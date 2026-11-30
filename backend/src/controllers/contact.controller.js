import { pool } from '../database.js';
import { httpError } from '../middleware/errors.js';

/**
 * Consultas / mensajes de contacto.
 * - createMessage: público (captura el usuario si está logueado).
 * - listMessages: admin/editor, con filtros por estado.
 * - updateMessageEstado: admin/editor, marcar como respondida/nueva.
 */

export async function createMessage(req, res, next) {
  try {
    const { nombre, email, asunto, mensaje, producto_id } = req.body;
    const [result] = await pool.query(
      `INSERT INTO mensajes_contacto
         (nombre, email, asunto, mensaje, producto_id, usuario_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nombre, email, asunto, mensaje, producto_id ?? null, req.usuario?.id ?? null],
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
      `SELECT m.id, m.nombre, m.email, m.asunto, m.mensaje, m.estado, m.creado_en,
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
