import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.__ecellPrisma ||
  new PrismaClient({
    log: env.isProd ? ['warn', 'error'] : ['warn', 'error'],
  });

if (!env.isProd) {
  globalForPrisma.__ecellPrisma = prisma;
}

export async function connectDB() {
  if (!env.databaseUrl) {
    throw new Error('DATABASE_URL is not set. Add your PostgreSQL URI in server/.env.');
  }
  await prisma.$connect();
  await prisma.$queryRaw`SELECT 1`;
  console.log('[db] Connected to PostgreSQL via Prisma.');
  return prisma;
}

export async function disconnectDB() {
  await prisma.$disconnect();
  console.log('[db] PostgreSQL connection closed.');
}

export async function checkDBHealth() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return 'connected';
  } catch {
    return 'disconnected';
  }
}
