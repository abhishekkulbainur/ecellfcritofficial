import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const ACCESS_COOKIE = 'ecell_access';
export const REFRESH_COOKIE = 'ecell_refresh';
export const CSRF_COOKIE = 'ecell_csrf';

function parseDurationMs(ttl, fallbackMs) {
  const m = String(ttl || '').trim().match(/^(\d+)(s|m|h|d)$/i);
  if (!m) return fallbackMs;
  const n = Number(m[1]);
  const unit = m[2].toLowerCase();
  const mult = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[unit];
  return n * mult;
}

export function signAccessToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, tv: user.tokenVersion, type: 'access' },
    env.jwtAccessSecret,
    { expiresIn: env.jwtAccessTtl }
  );
}

export function signRefreshToken(user) {
  return jwt.sign(
    { sub: user.id, tv: user.tokenVersion, type: 'refresh' },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshTtl }
  );
}

export function verifyAccessToken(token) {
  const payload = jwt.verify(token, env.jwtAccessSecret);
  if (payload?.type !== 'access' || !payload?.sub) {
    throw new Error('Invalid access token type');
  }
  return payload;
}

export function verifyRefreshToken(token) {
  const payload = jwt.verify(token, env.jwtRefreshSecret);
  if (payload?.type !== 'refresh' || !payload?.sub) {
    throw new Error('Invalid refresh token type');
  }
  return payload;
}

export function generateCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

function cookieBaseOptions() {
  return {
    secure: env.isProd,
    sameSite: env.cookieSameSite || 'lax',
  };
}

export function setAuthCookies(res, { accessToken, refreshToken, csrfToken }) {
  const base = cookieBaseOptions();
  const accessMaxAge = parseDurationMs(env.jwtAccessTtl, 15 * 60_000);
  const refreshMaxAge = parseDurationMs(env.jwtRefreshTtl, 7 * 86_400_000);

  res.cookie(ACCESS_COOKIE, accessToken, {
    ...base,
    httpOnly: true,
    path: '/api',
    maxAge: accessMaxAge,
  });

  res.cookie(REFRESH_COOKIE, refreshToken, {
    ...base,
    httpOnly: true,
    path: '/api/auth',
    maxAge: refreshMaxAge,
  });

  res.cookie(CSRF_COOKIE, csrfToken, {
    ...base,
    httpOnly: false, // Readable by frontend JS for X-CSRF-Token double-submit header
    path: '/',
    maxAge: refreshMaxAge,
  });
}

export function clearAuthCookies(res) {
  const base = cookieBaseOptions();
  res.clearCookie(ACCESS_COOKIE, { ...base, httpOnly: true, path: '/api' });
  res.clearCookie(REFRESH_COOKIE, { ...base, httpOnly: true, path: '/api/auth' });
  res.clearCookie(CSRF_COOKIE, { ...base, httpOnly: false, path: '/' });
}

export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
