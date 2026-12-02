import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { pool } from '../database.js';
import { config } from '../config.js';
import { httpError } from '../middleware/errors.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
} from '../utilidades/tokens.js';
import { sendMail } from '../utilidades/mail.js';

const ROL_CLIENTE = 'cliente';

/** Carga un usuario (con su rol) por id. */
async function findUserById(id) {
  const [rows] = await pool.query(
    `SELECT u.id, u.nombre, u.email, u.activo, r.nombre AS rol
       FROM usuarios u JOIN roles r ON r.id = u.rol_id WHERE u.id = ?`,
    [id],
  );
  return rows[0] || null;
}

/** Crea tokens de acceso + renovación y persiste el refresh token (hash). */
async function issueTokens(usuario) {
  const accessToken = signAccessToken(usuario);
  const refreshToken = signRefreshToken(usuario);
  const expiresAt = new Date(Date.now() + config.jwt.refreshExpiresSeconds * 1000);
  await pool.query(
    'INSERT INTO refresh_tokens (usuario_id, token_hash, expires_at) VALUES (?, ?, ?)',
    [usuario.id, hashToken(refreshToken), expiresAt],
  );
  return { accessToken, refreshToken };
}

/** Convierte una fila de usuario (con rol) al payload público. */
function toPublicUser(usuario) {
  return {
    id: usuario.id,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol,
  };
}

export async function register(req, res, next) {
  try {
    const { nombre, email, password } = req.body;

    const [rolRows] = await pool.query('SELECT id FROM roles WHERE nombre = ?', [
      ROL_CLIENTE,
    ]);
    if (rolRows.length === 0) {
      throw httpError(500, 'Rol de cliente no configurado en la base de datos');
    }

    const [existing] = await pool.query('SELECT id FROM usuarios WHERE email = ?', [
      email,
    ]);
    if (existing.length > 0) {
      throw httpError(409, 'Ya existe una cuenta con ese email');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO usuarios (nombre, email, password_hash, rol_id) VALUES (?, ?, ?, ?)',
      [nombre, email, passwordHash, rolRows[0].id],
    );

    const usuario = await findUserById(result.insertId);
    const tokens = await issueTokens(usuario);

    res.status(201).json({
      ok: true,
      usuario: toPublicUser(usuario),
      ...tokens,
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const [rows] = await pool.query(
      `SELECT u.id, u.nombre, u.email, u.password_hash, u.activo, r.nombre AS rol
         FROM usuarios u JOIN roles r ON r.id = u.rol_id WHERE u.email = ?`,
      [email],
    );

    const usuario = rows[0];
    if (!usuario) {
      throw httpError(401, 'Email o contraseña incorrectos');
    }
    if (!usuario.activo) {
      throw httpError(403, 'Tu cuenta está deshabilitada');
    }
    if (!usuario.password_hash) {
      throw httpError(
        400,
        'Esta cuenta se creó con una red social. Iniciá sesión con ese proveedor.',
      );
    }

    const valid = await bcrypt.compare(password, usuario.password_hash);
    if (!valid) {
      throw httpError(401, 'Email o contraseña incorrectos');
    }

    const tokens = await issueTokens(usuario);
    res.json({ ok: true, usuario: toPublicUser(usuario), ...tokens });
  } catch (error) {
    next(error);
  }
}

export async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw httpError(401, 'Sesión vencida. Volvé a iniciar sesión.');
    }

    const hash = hashToken(refreshToken);
    const [rows] = await pool.query(
      'SELECT id, usuario_id, expires_at FROM refresh_tokens WHERE token_hash = ?',
      [hash],
    );
    if (rows.length === 0) {
      throw httpError(401, 'Sesión inválida. Volvé a iniciar sesión.');
    }
    const stored = rows[0];
    if (new Date(stored.expires_at).getTime() < Date.now()) {
      await pool.query('DELETE FROM refresh_tokens WHERE id = ?', [stored.id]);
      throw httpError(401, 'Sesión vencida. Volvé a iniciar sesión.');
    }

    // Rotación: se invalida el refresh anterior y se emiten nuevos tokens.
    await pool.query('DELETE FROM refresh_tokens WHERE id = ?', [stored.id]);
    const usuario = await findUserById(payload.sub);
    if (!usuario || !usuario.activo) {
      throw httpError(401, 'Usuario no encontrado o deshabilitado');
    }

    const tokens = await issueTokens(usuario);
    res.json({ ok: true, usuario: toPublicUser(usuario), ...tokens });
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await pool.query('DELETE FROM refresh_tokens WHERE token_hash = ?', [
        hashToken(refreshToken),
      ]);
    }
    res.json({ ok: true, mensaje: 'Sesión cerrada correctamente' });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res) {
  res.json({ ok: true, usuario: toPublicUser(req.usuario) });
}

/* ------------------------------------------------------------------ */
/* Recuperación de contraseña                                           */
/* ------------------------------------------------------------------ */

/**
 * Genera un token de recuperación y envía el enlace por email.
 */
export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const [rows] = await pool.query('SELECT id FROM usuarios WHERE email = ?', [
      email.toLowerCase(),
    ]);

    if (rows.length === 0) {
      // No revelamos si el email existe.
      return res.json({
        ok: true,
        mensaje: 'Si el email existe, te enviamos un enlace para restablecer tu contraseña.',
      });
    }

    const token = crypto.randomBytes(32).toString('hex');
    // Usamos DATE_ADD(NOW(), ...) en SQL para evitar desfases de zona horaria
    // entre el proceso Node y el servidor MySQL.
    await pool.query(
      "UPDATE usuarios SET reset_token = ?, reset_expira = DATE_ADD(NOW(), INTERVAL 1 HOUR) WHERE id = ?",
      [token, rows[0].id],
    );

    const link = `${config.frontendUrl}/reset-password?token=${token}`;
    await sendMail({
      to: email,
      subject: 'Restablecé tu contraseña - Little Chochi',
      text:
        `Hola! Recibimos un pedido para restablecer tu contraseña.\n\n` +
        `Ingresá a este enlace para crear una nueva contraseña (vence en 1 hora):\n${link}\n\n` +
        `Si no fuiste vos, ignorá este correo.`,
      html: `<div style="font-family:sans-serif;max-width:520px;margin:auto;color:#333">
        <h2 style="color:#d43f7a;margin-bottom:4px">Little Chochi</h2>
        <p>Hola 👋 Recibimos un pedido para restablecer tu contraseña.</p>
        <p>Hacé clic en el botón para crear una nueva contraseña (vence en 1 hora):</p>
        <p style="margin:24px 0">
          <a href="${link}" style="background:#d43f7a;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">Restablecer contraseña</a>
        </p>
        <p style="color:#888;font-size:13px">Si no fuiste vos, ignorá este correo.</p>
      </div>`,
    });

    res.json({
      ok: true,
      mensaje: 'Te enviamos un email con el enlace para restablecer tu contraseña.',
    });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;

    const [rows] = await pool.query(
      'SELECT id FROM usuarios WHERE reset_token = ? AND reset_expira > NOW()',
      [token],
    );
    if (rows.length === 0) {
      throw httpError(400, 'El enlace es inválido o ya expiró');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await pool.query(
      'UPDATE usuarios SET password_hash = ?, reset_token = NULL, reset_expira = NULL WHERE id = ?',
      [passwordHash, rows[0].id],
    );

    res.json({ ok: true, mensaje: 'Contraseña actualizada. Ya podés iniciar sesión.' });
  } catch (error) {
    next(error);
  }
}

/* ------------------------------------------------------------------ */
/* Login social (Google, Facebook, GitHub)                             */
/* ------------------------------------------------------------------ */

/** Verifica el token/código contra el proveedor y devuelve la identidad. */
async function verifySocial(proveedor, token, code) {
  if (proveedor === 'google') {
    // Intenta como id_token (JWT de OpenID Connect, viene del SDK nativo de Google).
    const tokenInfoRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(token)}`,
    );
    if (tokenInfoRes.ok) {
      const data = await tokenInfoRes.json();
      return { socialId: data.sub, email: data.email, nombre: data.name };
    }

    // Fallback: access_token (flujo web de expo-auth-session).
    const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!userRes.ok) throw httpError(401, 'No se pudo validar el token de Google');
    const data2 = await userRes.json();
    return { socialId: data2.sub, email: data2.email, nombre: data2.name };
  }

  if (proveedor === 'facebook') {
    const res = await fetch(
      `https://graph.facebook.com/me?fields=id,name,email&access_token=${encodeURIComponent(token)}`,
    );
    if (!res.ok) throw httpError(401, 'No se pudo validar el token de Facebook');
    const data = await res.json();
    return { socialId: data.id, email: data.email, nombre: data.name };
  }

  if (proveedor === 'github') {
    // GitHub usa el flujo de código de autorización: si viene `code`, lo cambiamos por un access token.
    let accessToken = token;
    if (!accessToken && code) {
      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          client_id: config.github.clientId,
          client_secret: config.github.clientSecret,
          code,
        }),
      });
      if (!tokenRes.ok) throw httpError(401, 'No se pudo validar el código de GitHub');
      const tokenData = await tokenRes.json();
      accessToken = tokenData.access_token;
    }
    if (!accessToken) throw httpError(401, 'No se pudo validar el token de GitHub');

    const userRes = await fetch('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${accessToken}`, 'User-Agent': 'little-chochi' },
    });
    if (!userRes.ok) throw httpError(401, 'No se pudo validar el token de GitHub');
    const data = await userRes.json();
    let email = data.email;
    if (!email) {
      const emailsRes = await fetch('https://api.github.com/user/emails', {
        headers: { Authorization: `Bearer ${accessToken}`, 'User-Agent': 'little-chochi' },
      });
      if (emailsRes.ok) {
        const emails = await emailsRes.json();
        const primary = emails.find((e) => e.primary && e.verified) || emails[0];
        email = primary?.email;
      }
    }
    return { socialId: String(data.id), email, nombre: data.name || data.login };
  }

  throw httpError(400, 'Proveedor social no soportado');
}

export async function socialLogin(req, res, next) {
  try {
    const { proveedor, token, code } = req.body;
    const identity = await verifySocial(proveedor, token, code);

    if (!identity.socialId) {
      throw httpError(401, 'No se pudo obtener la identidad del proveedor');
    }

    // 1) ¿Ya existe esta identidad social?
    const [identityRows] = await pool.query(
      `SELECT i.usuario_id, u.id, u.nombre, u.email, u.activo, r.nombre AS rol
         FROM identidades_sociales i
         JOIN usuarios u ON u.id = i.usuario_id
         JOIN roles r ON r.id = u.rol_id
        WHERE i.proveedor = ? AND i.social_id = ?`,
      [proveedor, identity.socialId],
    );

    if (identityRows.length > 0) {
      const usuario = identityRows[0];
      if (!usuario.activo) throw httpError(403, 'Tu cuenta está deshabilitada');
      const tokens = await issueTokens(usuario);
      return res.json({ ok: true, usuario: toPublicUser(usuario), ...tokens });
    }

    // 2) ¿Existe un usuario con ese email? (vinculamos la identidad)
    if (identity.email) {
      const [emailRows] = await pool.query(
        `SELECT u.id, u.nombre, u.email, u.activo, r.nombre AS rol
           FROM usuarios u JOIN roles r ON r.id = u.rol_id WHERE u.email = ?`,
        [identity.email.toLowerCase()],
      );
      if (emailRows.length > 0) {
        const usuario = emailRows[0];
        if (!usuario.activo) throw httpError(403, 'Tu cuenta está deshabilitada');
        await pool.query(
          'INSERT IGNORE INTO identidades_sociales (usuario_id, proveedor, social_id) VALUES (?, ?, ?)',
          [usuario.id, proveedor, identity.socialId],
        );
        const tokens = await issueTokens(usuario);
        return res.json({ ok: true, usuario: toPublicUser(usuario), ...tokens });
      }
    }

    // 3) Crear un usuario nuevo (rol cliente) y vincular la identidad.
    const nombre = identity.nombre || proveedor;
    const email = identity.email
      ? identity.email.toLowerCase()
      : `${identity.socialId}@${proveedor}.social`;

    const [rolRows] = await pool.query('SELECT id FROM roles WHERE nombre = ?', [
      ROL_CLIENTE,
    ]);
    const [result] = await pool.query(
      'INSERT INTO usuarios (nombre, email, password_hash, rol_id) VALUES (?, ?, NULL, ?)',
      [nombre, email, rolRows[0].id],
    );
    await pool.query(
      'INSERT INTO identidades_sociales (usuario_id, proveedor, social_id) VALUES (?, ?, ?)',
      [result.insertId, proveedor, identity.socialId],
    );

    const usuario = await findUserById(result.insertId);
    const tokens = await issueTokens(usuario);
    res.status(201).json({ ok: true, usuario: toPublicUser(usuario), ...tokens });
  } catch (error) {
    next(error);
  }
}
