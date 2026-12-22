import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { checkDBHealth } from './config/prisma.js';
import { isCloudinaryReady } from './config/cloudinary.js';
import authRoutes from './routes/auth.routes.js';
import adminRoutes from './routes/admin.routes.js';
import publicRoutes from './routes/public.routes.js';

export function createApp() {
  const app = express();

  if (env.isProd) {
    app.set('trust proxy', 1);
  }

  const corsOptions = {
    origin(origin, callback) {
      if (!origin || env.corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
  };

  app.use(helmet());
  app.use(cors(corsOptions));
  app.options('*', cors(corsOptions));

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());

  app.get('/', (_req, res) => {
    res.json({
      ok: true,
      service: 'ecell-server',
      message: 'E-Cell API is running. Use the frontend app at http://localhost:5173 or /api/* endpoints.',
      endpoints: {
        health: '/api/health',
        publicSiteData: '/api/public/site-data',
        publicEnquiries: '/api/public/enquiries',
        auth: '/api/auth/*',
        admin: '/api/admin/*',
      },
    });
  });

  app.get('/api/health', async (_req, res) => {
    const database = await checkDBHealth();
    const ok = database === 'connected';
    res.status(ok ? 200 : 503).json({
      ok,
      service: 'ecell-server',
      environment: env.nodeEnv,
      database,
      cloudinary: isCloudinaryReady() ? 'configured' : 'unconfigured',
      timestamp: new Date().toISOString(),
    });
  });

  // Phase 2 & 3 routes
  app.use('/api/public', publicRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);

  app.use((req, res) => {
    res.status(404).json({
      ok: false,
      error: `Route not found: ${req.method} ${req.originalUrl}`,
    });
  });

  app.use((err, _req, res, _next) => {
    const rawStatus =
      err.status ||
      err.statusCode ||
      err.http_code ||
      (err.message === 'Origin not allowed by CORS' ? 403 : 500);
    const status = Number.isInteger(rawStatus) && rawStatus >= 400 && rawStatus <= 599 ? rawStatus : 500;
    if (!env.isProd) {
      console.error('[error]', err);
    }
    res.status(status).json({
      ok: false,
      error: status >= 500 && status !== 503 && env.isProd ? 'Internal server error' : err.message,
    });
  });

  return app;
}
