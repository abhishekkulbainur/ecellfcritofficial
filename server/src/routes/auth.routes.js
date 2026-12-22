import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireAllowedOrigin, requireCsrf } from '../middleware/csrf.js';
import { authRefreshLimiter, loginLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { changePasswordSchema, loginSchema } from '../validators/auth.validators.js';
import {
  changePassword,
  getMe,
  login,
  logout,
  refreshSession,
  revokeAllSessions,
} from '../controllers/auth.controller.js';

const router = Router();

router.post('/login', loginLimiter, requireAllowedOrigin, validate({ body: loginSchema }), login);
router.post('/refresh', authRefreshLimiter, requireCsrf, refreshSession);
router.post('/logout', requireCsrf, logout);
router.get('/me', requireAuth, getMe);
router.patch(
  '/password',
  requireAuth,
  requireCsrf,
  validate({ body: changePasswordSchema }),
  changePassword
);
router.post('/revoke-sessions', requireAuth, requireCsrf, revokeAllSessions);

export default router;
