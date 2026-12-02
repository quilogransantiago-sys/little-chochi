import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errors.js';
import {
  createMessage,
  listMessages,
  listMyMessages,
  updateMessageEstado,
  respondMessage,
  replyMessage,
} from '../controllers/contact.controller.js';
import { contactSchema, respondSchema, replySchema } from '../utilidades/validators.js';

const router = Router();

// Usuario logueado: envía consulta (queda asociada a su cuenta) y ve las propias.
router.post('/', requireAuth, validate(contactSchema), asyncHandler(createMessage));
router.get('/mine', requireAuth, asyncHandler(listMyMessages));
router.post('/:id/reply', requireAuth, validate(replySchema), asyncHandler(replyMessage));

// Admin/editor
router.get('/', requireAuth, requireRole('admin', 'editor'), asyncHandler(listMessages));
router.patch('/:id', requireAuth, requireRole('admin', 'editor'), asyncHandler(updateMessageEstado));
router.patch('/:id/respuesta', requireAuth, requireRole('admin', 'editor'), validate(respondSchema), asyncHandler(respondMessage));

export default router;
