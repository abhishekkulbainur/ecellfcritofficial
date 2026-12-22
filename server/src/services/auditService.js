import { prisma } from '../config/prisma.js';

/**
 * Persists an administrative or authentication audit event in PostgreSQL.
 * Never throws so transient logging hiccups don't mask primary errors,
 * though unexpected logging failures are reported to server logs.
 */
export async function recordAudit(
  req,
  { actorId = null, actorEmail = '', action, resource, resourceId = '', summary = '' }
) {
  try {
    const ip = String(req?.ip || req?.socket?.remoteAddress || '').slice(0, 64);
    const userAgent = String(req?.get?.('user-agent') || '').slice(0, 300);

    await prisma.auditLog.create({
      data: {
        actorId,
        actorEmail: String(actorEmail || req?.admin?.email || '').toLowerCase().slice(0, 160),
        action: String(action).slice(0, 80),
        resource: String(resource).slice(0, 80),
        resourceId: String(resourceId || '').slice(0, 120),
        summary: String(summary || '').slice(0, 300),
        ip,
        userAgent,
      },
    });
  } catch (err) {
    console.error('[audit] Failed to write audit log:', err.message);
  }
}
