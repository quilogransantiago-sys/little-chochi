import { pool } from './database.js';

/**
 * Migración idempotente para agregar carrito/compra simulada + stock y
 * mejorar las consultas. Segura de ejecutar varias veces.
 *
 * Uso: node src/migrate.js
 */

async function columnExists(table, column) {
  const [rows] = await pool.query(
    `SELECT 1
       FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [table, column],
  );
  return rows.length > 0;
}

async function migrate() {
  // 1) productos.stock
  if (!(await columnExists('productos', 'stock'))) {
    await pool.query(
      'ALTER TABLE productos ADD COLUMN stock INT UNSIGNED NOT NULL DEFAULT 0 AFTER precio',
    );
    console.log('✔ productos.stock agregado');
  } else {
    console.log('• productos.stock ya existe');
  }

  // 2) mensajes_contacto: asunto, estado, usuario_id
  if (!(await columnExists('mensajes_contacto', 'asunto'))) {
    await pool.query(
      "ALTER TABLE mensajes_contacto ADD COLUMN asunto VARCHAR(200) NOT NULL DEFAULT '' AFTER email",
    );
    console.log('✔ mensajes_contacto.asunto agregado');
  }
  if (!(await columnExists('mensajes_contacto', 'estado'))) {
    await pool.query(
      "ALTER TABLE mensajes_contacto ADD COLUMN estado VARCHAR(20) NOT NULL DEFAULT 'nueva' AFTER mensaje",
    );
    console.log('✔ mensajes_contacto.estado agregado');
  }
  if (!(await columnExists('mensajes_contacto', 'usuario_id'))) {
    await pool.query(
      'ALTER TABLE mensajes_contacto ADD COLUMN usuario_id INT UNSIGNED NULL AFTER producto_id',
    );
    console.log('✔ mensajes_contacto.usuario_id agregado');
  }
  if (!(await columnExists('mensajes_contacto', 'respuesta'))) {
    await pool.query(
      'ALTER TABLE mensajes_contacto ADD COLUMN respuesta TEXT NULL AFTER mensaje',
    );
    console.log('✔ mensajes_contacto.respuesta agregado');
  }
  if (!(await columnExists('mensajes_contacto', 'respuesta_usuario'))) {
    await pool.query(
      'ALTER TABLE mensajes_contacto ADD COLUMN respuesta_usuario TEXT NULL AFTER respuesta',
    );
    console.log('✔ mensajes_contacto.respuesta_usuario agregado');
  }

  // 2b) usuarios: tokens de recuperación de contraseña
  if (!(await columnExists('usuarios', 'reset_token'))) {
    await pool.query(
      'ALTER TABLE usuarios ADD COLUMN reset_token VARCHAR(120) NULL AFTER password_hash',
    );
    console.log('✔ usuarios.reset_token agregado');
  }
  if (!(await columnExists('usuarios', 'reset_expira'))) {
    await pool.query(
      'ALTER TABLE usuarios ADD COLUMN reset_expira DATETIME NULL AFTER reset_token',
    );
    console.log('✔ usuarios.reset_expira agregado');
  }

  // 3) Tablas de pedidos
  await pool.query(`
    CREATE TABLE IF NOT EXISTS pedidos (
      id         INT UNSIGNED   NOT NULL AUTO_INCREMENT,
      usuario_id INT UNSIGNED   NOT NULL,
      total      DECIMAL(12, 2) NOT NULL DEFAULT 0,
      estado     VARCHAR(20)    NOT NULL DEFAULT 'confirmado',
      creado_en  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_pedidos_usuario (usuario_id),
      CONSTRAINT fk_pedido_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS pedido_items (
      id              INT UNSIGNED   NOT NULL AUTO_INCREMENT,
      pedido_id       INT UNSIGNED   NOT NULL,
      producto_id     INT UNSIGNED   NOT NULL,
      cantidad        INT UNSIGNED   NOT NULL DEFAULT 1,
      precio_unitario DECIMAL(12, 2) NOT NULL,
      PRIMARY KEY (id),
      KEY idx_items_pedido (pedido_id),
      KEY idx_items_producto (producto_id),
      CONSTRAINT fk_item_pedido FOREIGN KEY (pedido_id)
        REFERENCES pedidos (id) ON DELETE CASCADE,
      CONSTRAINT fk_item_producto FOREIGN KEY (producto_id)
        REFERENCES productos (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  console.log('✔ tablas pedidos y pedido_items listas');

  // 4) Dar stock a los productos de ejemplo que quedaron en 0
  const [r] = await pool.query(
    'UPDATE productos SET stock = 8 WHERE es_ejemplo = 1 AND stock = 0',
  );
  console.log(`✔ stock inicial en productos de ejemplo: ${r.affectedRows}`);

  console.log('✔ Migración completada');
}

migrate()
  .then(() => pool.end())
  .catch(async (error) => {
    console.error('✖ Error en la migración:', error.message);
    await pool.end();
    process.exit(1);
  });
