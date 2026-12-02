import { pool } from '../database.js';
import { httpError } from '../middleware/errors.js';

/**
 * Consultas / mensajes de contacto.
 * - createMessage: requiere login (la consulta queda asociada a la cuenta).
 * - listMessages: admin/editor, con filtro por estado.
 * - listMyMessages: el usuario logueado ve sus consultas y respuestas.
 * - updateMessageEstado: admin/editor, marcar como respondida/nueva.
 * - respondMessage: admin/editor, responder una consulta.
 */

export async function createMessage(req, res, next) {
  try {
    const { asunto, mensaje, producto_id } = req.body;
    const [result] = await pool.query(
      `INSERT INTO mensajes_contacto
         (nombre, email, asunto, mensaje, producto_id, usuario_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.usuario.nombre, req.usuario.email, asunto, mensaje, producto_id ?? null, req.usuario.id],
    );
    res.status(201).json({
      ok: true,
      mensaje: 'Tu consulta fue enviada. Te responderemos a la brevedad.',
      id: result.insertId,
    });
  } catch (error) {
    next(error);
  }
}

export async function listMessages(req, res, next) {
  try {
    const { estado } = req.query;
    const where = [];
    const params = [];

    if (estado === 'nueva' || estado === 'respondida') {
      where.push('m.estado = ?');
      params.push(estado);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT m.id, m.nombre, m.email, m.asunto, m.mensaje, m.respuesta, m.respuesta_usuario,
              m.estado, m.creado_en,
              m.producto_id, p.nombre AS producto,
              m.usuario_id, u.nombre AS usuario, u.email AS usuario_email
         FROM mensajes_contacto m
         LEFT JOIN productos p ON p.id = m.producto_id
         LEFT JOIN usuarios u ON u.id = m.usuario_id
         ${whereSql}
        ORDER BY m.creado_en DESC`,
      params,
    );
    res.json({ ok: true, data: rows });
  } catch (error) {
    next(error);
  }
}

export async function listMyMessages(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT m.id, m.asunto, m.mensaje, m.respuesta, m.respuesta_usuario, m.estado, m.creado_en,
              m.producto_id, p.nombre AS producto
         FROM mensajes_contacto m
         LEFT JOIN productos p ON p.id = m.producto_id
        WHERE m.usuario_id = ?
        ORDER BY m.creado_en DESC`,
      [req.usuario.id],
    );
    res.json({ ok: true, data: rows });
  } catch (error) {
    next(error);
  }
}

export async function updateMessageEstado(req, res, next) {
  try {
    const { estado } = req.body;
    if (estado !== 'nueva' && estado !== 'respondida') {
      throw httpError(400, 'El estado debe ser "nueva" o "respondida"');
    }

    const [result] = await pool.query(
      'UPDATE mensajes_contacto SET estado = ? WHERE id = ?',
      [estado, req.params.id],
    );
    if (result.affectedRows === 0) {
      throw httpError(404, 'Consulta no encontrada');
    }

    res.json({ ok: true, mensaje: 'Estado actualizado' });
  } catch (error) {
    next(error);
  }
}

export async function respondMessage(req, res, next) {
  try {
    const { respuesta } = req.body;
    const [result] = await pool.query(
      "UPDATE mensajes_contacto SET respuesta = ?, estado = 'respondida' WHERE id = ?",
      [respuesta, req.params.id],
    );
    if (result.affectedRows === 0) {
      throw httpError(404, 'Consulta no encontrada');
    }

    res.json({ ok: true, mensaje: 'Respuesta enviada' });
  } catch (error) {
    next(error);
  }
}

/**
 * El usuario responde/seguimiento a una consulta existente.
 * Deja el estado en "nueva" para que el admin la vea pendiente de respuesta.
 */
export async function replyMessage(req, res, next) {
  try {
    const { mensaje } = req.body;

    const [rows] = await pool.query(
      'SELECT usuario_id FROM mensajes_contacto WHERE id = ?',
      [req.params.id],
    );
    if (!rows.length) throw httpError(404, 'Consulta no encontrada');
    if (rows[0].usuario_id !== req.usuario.id) {
      throw httpError(403, 'No podés responder esta consulta');
    }

    await pool.query(
      "UPDATE mensajes_contacto SET respuesta_usuario = ?, estado = 'nueva' WHERE id = ?",
      [mensaje, req.params.id],
    );

    res.json({ ok: true, mensaje: 'Tu mensaje fue enviado' });
  } catch (error) {
    next(error);
  }
}
