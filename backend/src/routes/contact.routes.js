import { Router } from 'express';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errors.js';
import { createMessage, listMessages, updateMessageEstado } from '../controllers/contact.controller.js';
import { contactSchema } from '../utilidades/validators.js';

const router = Router();

// Pública (captura al usuario si está logueado)
router.post('/', optionalAuth, validate(contactSchema), asyncHandler(createMessage));

// Admin/editor
router.get('/', requireAuth, requireRole('admin', 'editor'), asyncHandler(listMessages));
router.patch('/:id', requireAuth, requireRole('admin', 'editor'), asyncHandler(updateMessageEstado));

export default router;
