import { prisma } from '../config/prisma.js';

export async function listAuditLogs(req, res, next) {
  try {
    const { page, limit, resource, action, actorId } = req.query;
    const where = {};
    if (resource) where.resource = resource;
    if (action) where.action = action;
    if (actorId) where.actorId = actorId;

    const skip = (page - 1) * limit;

    const [total, logs] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          actor: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      }),
    ]);

    return res.json({
      ok: true,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      logs,
    });
  } catch (err) {
    return next(err);
  }
}
