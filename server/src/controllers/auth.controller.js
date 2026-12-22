import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { ADMIN_SAFE_SELECT } from '../middleware/auth.js';
import { getPermissionsForRole } from '../middleware/rbac.js';
import { recordAudit } from '../services/auditService.js';
import {
  ACCESS_COOKIE,
  CSRF_COOKIE,
  REFRESH_COOKIE,
  clearAuthCookies,
  generateCsrfToken,
  sanitizeUser,
  setAuthCookies,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from '../services/tokenService.js';

// Constant-time fallback hash used when an unknown email attempts login
const DUMMY_HASH = '$2a$12$C6UzMDM.H6dfI/f/IKcEeO6k/Q1f3z3M6xO2qW9V1x/jP5x9Y6Z2y';

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await prisma.adminUser.findUnique({
      where: { email },
      select: { ...ADMIN_SAFE_SELECT, passwordHash: true },
    });

    const hashToCheck = user ? user.passwordHash : DUMMY_HASH;
    const valid = await bcrypt.compare(password, hashToCheck);

    if (!user || !valid || !user.isActive) {
      await recordAudit(req, {
        actorId: user?.id || null,
        actorEmail: email,
        action: 'LOGIN_FAILED',
        resource: 'auth',
        resourceId: user?.id || '',
        summary: !user
          ? 'Failed login attempt for unknown email'
          : !user.isActive
            ? 'Login blocked for deactivated admin account'
            : 'Invalid password on login attempt',
      });
      return res.status(401).json({ ok: false, error: 'Invalid email or password' });
    }

    const updated = await prisma.adminUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
      select: ADMIN_SAFE_SELECT,
    });

    const accessToken = signAccessToken(updated);
    const refreshToken = signRefreshToken(updated);
    const csrfToken = generateCsrfToken();

    setAuthCookies(res, { accessToken, refreshToken, csrfToken });

    await recordAudit(req, {
      actorId: updated.id,
      actorEmail: updated.email,
      action: 'LOGIN_SUCCESS',
      resource: 'auth',
      resourceId: updated.id,
      summary: `Logged in as ${updated.role}`,
    });

    return res.json({
      ok: true,
      user: sanitizeUser(updated),
      permissions: getPermissionsForRole(updated.role),
      csrfToken,
    });
  } catch (err) {
    return next(err);
  }
}

export async function refreshSession(req, res, next) {
  try {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (!token) {
      return res.status(401).json({ ok: false, error: 'Refresh token missing' });
    }

    let payload;
    try {
      payload = verifyRefreshToken(token);
    } catch {
      clearAuthCookies(res);
      return res.status(401).json({ ok: false, error: 'Refresh token expired or invalid' });
    }

    const user = await prisma.adminUser.findUnique({
      where: { id: payload.sub },
      select: ADMIN_SAFE_SELECT,
    });

    if (!user || !user.isActive || user.tokenVersion !== payload.tv) {
      clearAuthCookies(res);
      return res.status(401).json({ ok: false, error: 'Session revoked or inactive' });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    const csrfToken = generateCsrfToken();

    setAuthCookies(res, { accessToken, refreshToken, csrfToken });

    await recordAudit(req, {
      actorId: user.id,
      actorEmail: user.email,
      action: 'SESSION_REFRESH',
      resource: 'auth',
      resourceId: user.id,
      summary: 'Refreshed session cookies',
    });

    return res.json({
      ok: true,
      user: sanitizeUser(user),
      permissions: getPermissionsForRole(user.role),
      csrfToken,
    });
  } catch (err) {
    return next(err);
  }
}

export async function logout(req, res) {
  let actorId = null;
  let actorEmail = '';

  const access = req.cookies?.[ACCESS_COOKIE];
  const refresh = req.cookies?.[REFRESH_COOKIE];
  try {
    if (access) {
      const payload = verifyAccessToken(access);
      actorId = payload.sub;
    } else if (refresh) {
      const payload = verifyRefreshToken(refresh);
      actorId = payload.sub;
    }
    if (actorId) {
      const u = await prisma.adminUser.findUnique({
        where: { id: actorId },
        select: { email: true },
      });
      actorEmail = u?.email || '';
    }
  } catch {
    // Ignore invalid/expired token on logout
  }

  clearAuthCookies(res);

  if (actorId) {
    await recordAudit(req, {
      actorId,
      actorEmail,
      action: 'LOGOUT',
      resource: 'auth',
      resourceId: actorId,
      summary: 'Administrator logged out',
    });
  }

  return res.json({ ok: true, message: 'Logged out' });
}

export function getMe(req, res) {
  const csrfToken = req.cookies?.[CSRF_COOKIE] || generateCsrfToken();
  if (!req.cookies?.[CSRF_COOKIE]) {
    res.cookie(CSRF_COOKIE, csrfToken, {
      httpOnly: false,
      sameSite: env.cookieSameSite || 'lax',
      secure: env.isProd,
      path: '/',
    });
  }

  return res.json({
    ok: true,
    user: req.admin,
    permissions: getPermissionsForRole(req.admin.role),
    csrfToken,
  });
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await prisma.adminUser.findUnique({
      where: { id: req.admin.id },
      select: { ...ADMIN_SAFE_SELECT, passwordHash: true },
    });

    if (!user || !user.isActive) {
      clearAuthCookies(res);
      return res.status(401).json({ ok: false, error: 'Account unavailable' });
    }

    const matches = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!matches) {
      await recordAudit(req, {
        actorId: user.id,
        actorEmail: user.email,
        action: 'PASSWORD_CHANGE_FAILED',
        resource: 'auth',
        resourceId: user.id,
        summary: 'Incorrect current password provided',
      });
      return res.status(400).json({ ok: false, error: 'Current password is incorrect' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    const updated = await prisma.adminUser.update({
      where: { id: user.id },
      data: {
        passwordHash,
        tokenVersion: { increment: 1 },
      },
      select: ADMIN_SAFE_SELECT,
    });

    // Issue fresh tokens for current session while invalidating all prior sessions
    const accessToken = signAccessToken(updated);
    const refreshToken = signRefreshToken(updated);
    const csrfToken = generateCsrfToken();
    setAuthCookies(res, { accessToken, refreshToken, csrfToken });

    await recordAudit(req, {
      actorId: updated.id,
      actorEmail: updated.email,
      action: 'PASSWORD_CHANGED',
      resource: 'auth',
      resourceId: updated.id,
      summary: 'Changed own password and revoked previous sessions',
    });

    return res.json({
      ok: true,
      message: 'Password updated and previous sessions revoked',
      csrfToken,
    });
  } catch (err) {
    return next(err);
  }
}

export async function revokeAllSessions(req, res, next) {
  try {
    await prisma.adminUser.update({
      where: { id: req.admin.id },
      data: { tokenVersion: { increment: 1 } },
    });

    clearAuthCookies(res);

    await recordAudit(req, {
      actorId: req.admin.id,
      actorEmail: req.admin.email,
      action: 'SESSIONS_REVOKED',
      resource: 'auth',
      resourceId: req.admin.id,
      summary: 'Revoked all active sessions for own account',
    });

    return res.json({ ok: true, message: 'All sessions revoked' });
  } catch (err) {
    return next(err);
  }
}
