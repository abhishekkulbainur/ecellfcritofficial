import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const parseOrigins = (raw) =>
  String(raw || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);

const parseSameSite = (raw, isProd) => {
  const val = String(raw || 'lax').trim().toLowerCase();
  if (val === 'none' && isProd) return 'none';
  if (val === 'strict') return 'strict';
  return 'lax';
};

const isProd = process.env.NODE_ENV === 'production';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT) || 5000,
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN),
  cookieSameSite: parseSameSite(process.env.COOKIE_SAME_SITE, isProd),
  databaseUrl: process.env.DATABASE_URL || '',
  directUrl: process.env.DIRECT_URL || '',

  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || '',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || '',
  jwtAccessTtl: process.env.JWT_ACCESS_TTL || '15m',
  jwtRefreshTtl: process.env.JWT_REFRESH_TTL || '7d',

  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },

  seedAdmin: {
    name: process.env.SEED_ADMIN_NAME || 'E-Cell Super Admin',
    email: process.env.SEED_ADMIN_EMAIL || '',
    password: process.env.SEED_ADMIN_PASSWORD || '',
  },
};

export function validateEnv({ requireDatabase = true, requireAuth = false } = {}) {
  const missing = [];
  if (requireDatabase && !env.databaseUrl) missing.push('DATABASE_URL');
  if (requireAuth) {
    if (!env.jwtAccessSecret || env.jwtAccessSecret.length < 32) {
      missing.push('JWT_ACCESS_SECRET (min 32 chars)');
    }
    if (!env.jwtRefreshSecret || env.jwtRefreshSecret.length < 32) {
      missing.push('JWT_REFRESH_SECRET (min 32 chars)');
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing or invalid environment variables in server/.env: ${missing.join(', ')}`
    );
  }
}
