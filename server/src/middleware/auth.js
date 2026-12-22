import { prisma } from '../config/prisma.js';
import {
  ACCESS_COOKIE,
  verifyAccessToken,
  sanitizeUser,
  clearAuthCookies,
} from '../services/tokenService.js';

export const ADMIN_SAFE_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  tokenVersion: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
};

/**
 * Verifies httpOnly access cookie, checks account isActive + tokenVersion for
 * instant revocation, and attaches sanitized user to req.admin.
 */
export async function requireAuth(req, res, next) {
  const token = req.cookies?.[ACCESS_COOKIE];
  if (!token) {
    return res.status(401).json({ ok: false, error: 'Authentication required' });
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    return res.status(401).json({ ok: false, error: 'Session expired or invalid' });
  }

  try {
    const user = await prisma.adminUser.findUnique({
      where: { id: payload.sub },
      select: ADMIN_SAFE_SELECT,
    });

    if (!user || !user.isActive || user.tokenVersion !== payload.tv) {
      clearAuthCookies(res);
      return res.status(401).json({ ok: false, error: 'Session is no longer valid' });
    }

    req.admin = sanitizeUser(user);
    req.authContext = { tokenVersion: user.tokenVersion };
    return next();
  } catch (err) {
    return next(err);
  }
}
