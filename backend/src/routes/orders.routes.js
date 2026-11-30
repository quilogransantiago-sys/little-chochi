import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errors.js';
import { createOrder, listOrders, getOrder } from '../controllers/orders.controller.js';
import { orderSchema } from '../utilidades/validators.js';

const router = Router();

// Crear pedido (cualquier usuario logueado)
router.post('/', requireAuth, validate(orderSchema), asyncHandler(createOrder));

// Leer pedidos (admin/editor)
router.get('/', requireAuth, requireRole('admin', 'editor'), asyncHandler(listOrders));
router.get('/:id', requireAuth, requireRole('admin', 'editor'), asyncHandler(getOrder));

export default router;
