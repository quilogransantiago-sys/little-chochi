import { pool } from '../database.js';
import { httpError } from '../middleware/errors.js';

/**
 * Pedidos (compra simulada).
 * - createOrder: valida stock, descuenta y guarda el pedido en una transacción.
 * - listOrders / getOrder: lectura para admin/editor.
 */

export async function createOrder(req, res, next) {
  const { items } = req.body;
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    let total = 0;
    const lineas = [];

    for (const item of items) {
      const [rows] = await connection.query(
        'SELECT id, nombre, precio, stock FROM productos WHERE id = ? FOR UPDATE',
        [item.producto_id],
      );
      if (rows.length === 0) {
        throw httpError(404, 'Uno de los productos no existe');
      }
      const producto = rows[0];
      if (Number(producto.stock) < item.cantidad) {
        throw httpError(
          400,
          `No hay suficiente stock de "${producto.nombre}" (quedan ${producto.stock})`,
        );
      }

      const precioUnitario = Number(producto.precio);
      total += precioUnitario * item.cantidad;
      lineas.push({ productoId: producto.id, cantidad: item.cantidad, precioUnitario });

      await connection.query(
        'UPDATE productos SET stock = stock - ? WHERE id = ?',
        [item.cantidad, producto.id],
      );
    }

    const [pedidoResult] = await connection.query(
      'INSERT INTO pedidos (usuario_id, total) VALUES (?, ?)',
      [req.usuario.id, total],
    );

    for (const linea of lineas) {
      await connection.query(
        'INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
        [pedidoResult.insertId, linea.productoId, linea.cantidad, linea.precioUnitario],
      );
    }

    await connection.commit();

    res.status(201).json({
      ok: true,
      mensaje: 'Pedido confirmado. ¡Gracias por tu compra!',
      data: { id: pedidoResult.insertId, total },
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
}

export async function listOrders(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT p.id, p.total, p.estado, p.creado_en,
              u.id AS usuario_id, u.nombre AS usuario, u.email AS usuario_email,
              COUNT(pi.id) AS cant_items, COALESCE(SUM(pi.cantidad), 0) AS cant_unidades
         FROM pedidos p
         JOIN usuarios u ON u.id = p.usuario_id
         LEFT JOIN pedido_items pi ON pi.pedido_id = p.id
        GROUP BY p.id, u.id
        ORDER BY p.creado_en DESC`,
    );
    res.json({ ok: true, data: rows.map((r) => ({ ...r, total: Number(r.total), cant_items: Number(r.cant_items), cant_unidades: Number(r.cant_unidades) })) });
  } catch (error) {
    next(error);
  }
}

export async function getOrder(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT p.id, p.total, p.estado, p.creado_en,
              u.id AS usuario_id, u.nombre AS usuario, u.email AS usuario_email
         FROM pedidos p
         JOIN usuarios u ON u.id = p.usuario_id
        WHERE p.id = ?`,
      [req.params.id],
    );
    if (rows.length === 0) {
      throw httpError(404, 'Pedido no encontrado');
    }

    const [items] = await pool.query(
      `SELECT pi.id, pi.cantidad, pi.precio_unitario,
              pr.id AS producto_id, pr.nombre AS producto
         FROM pedido_items pi
         JOIN productos pr ON pr.id = pi.producto_id
        WHERE pi.pedido_id = ?
        ORDER BY pi.id`,
      [req.params.id],
    );

    res.json({
      ok: true,
      data: {
        ...rows[0],
        total: Number(rows[0].total),
        items: items.map((i) => ({ ...i, precio_unitario: Number(i.precio_unitario) })),
      },
    });
  } catch (error) {
    next(error);
  }
}
