import { env, validateEnv } from './config/env.js';
import { connectDB, disconnectDB } from './config/prisma.js';
import { initCloudinary } from './config/cloudinary.js';
import { createApp } from './app.js';

async function start() {
  validateEnv({ requireDatabase: true, requireAuth: true });
  await connectDB();
  initCloudinary();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[server] Running in ${env.nodeEnv} mode at http://localhost:${env.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`\n[server] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((err) => {
  console.error('[server] Startup failed:', err.message);
  process.exit(1);
});
