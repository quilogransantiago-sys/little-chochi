import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/errors.js';
import {
  register,
  login,
  refresh,
  logout,
  me,
  socialLogin,
  forgotPassword,
  resetPassword,
} from '../controllers/auth.controller.js';
import {
  registerSchema,
  loginSchema,
  refreshSchema,
  socialLoginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../utilidades/validators.js';

const router = Router();

router.post('/register', validate(registerSchema), asyncHandler(register));
router.post('/login', validate(loginSchema), asyncHandler(login));
router.post('/refresh', validate(refreshSchema), asyncHandler(refresh));
router.post('/logout', asyncHandler(logout));
router.post('/social', validate(socialLoginSchema), asyncHandler(socialLogin));
router.post('/forgot-password', validate(forgotPasswordSchema), asyncHandler(forgotPassword));
router.post('/reset-password', validate(resetPasswordSchema), asyncHandler(resetPassword));

router.get('/me', requireAuth, asyncHandler(me));

export default router;
