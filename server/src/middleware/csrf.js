import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { CSRF_COOKIE } from '../services/tokenService.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function isAllowedOrigin(origin) {
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    return env.corsOrigins.includes(parsed.origin);
  } catch {
    return false;
  }
}

/**
 * Verifies Origin / Referer on state-changing requests (used on login before a
 * CSRF cookie exists as well as behind requireCsrf).
 */
export function requireAllowedOrigin(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();

  const origin = req.get('origin');
  const referer = req.get('referer');

  if (origin && !isAllowedOrigin(origin)) {
    return res.status(403).json({ ok: false, error: 'Invalid request origin' });
  }
  if (!origin && referer && !isAllowedOrigin(referer)) {
    return res.status(403).json({ ok: false, error: 'Invalid request referer' });
  }

  return next();
}

/**
 * Double-submit CSRF cookie verification for authenticated state-changing routes.
 * Requires `ecell_csrf` cookie to match `X-CSRF-Token` header via timing-safe comparison.
 */
export function requireCsrf(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();

  return requireAllowedOrigin(req, res, () => {
    const cookieToken = req.cookies?.[CSRF_COOKIE];
    const headerToken = req.get('x-csrf-token');

    if (!cookieToken || !headerToken || typeof cookieToken !== 'string' || typeof headerToken !== 'string') {
      return res.status(403).json({ ok: false, error: 'Missing CSRF token' });
    }

    const a = Buffer.from(cookieToken);
    const b = Buffer.from(headerToken);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(403).json({ ok: false, error: 'Invalid CSRF token' });
    }

    return next();
  });
}
