import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { ADMIN_SAFE_SELECT } from '../middleware/auth.js';
import { sanitizeUser } from '../services/tokenService.js';
import { recordAudit } from '../services/auditService.js';

export async function listAdminUsers(_req, res, next) {
  try {
    const users = await prisma.adminUser.findMany({
      orderBy: [{ role: 'asc' }, { createdAt: 'asc' }],
      select: ADMIN_SAFE_SELECT,
    });

    return res.json({
      ok: true,
      users: users.map(sanitizeUser),
    });
  } catch (err) {
    return next(err);
  }
}

export async function createAdminUser(req, res, next) {
  try {
    const { name, email, password, role } = req.body;

    const existing = await prisma.adminUser.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ ok: false, error: 'An admin account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const created = await prisma.adminUser.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        isActive: true,
        createdById: req.admin.id,
      },
      select: ADMIN_SAFE_SELECT,
    });

    await recordAudit(req, {
      actorId: req.admin.id,
      actorEmail: req.admin.email,
      action: 'ADMIN_USER_CREATED',
      resource: 'admin_user',
      resourceId: created.id,
      summary: `Created ${created.role} account for ${created.email}`,
    });

    return res.status(201).json({
      ok: true,
      user: sanitizeUser(created),
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateAdminUser(req, res, next) {
  try {
    const { id } = req.params;
    const { name, role, isActive, revokeSessions } = req.body;

    const target = await prisma.adminUser.findUnique({
      where: { id },
      select: ADMIN_SAFE_SELECT,
    });
    if (!target) {
      return res.status(404).json({ ok: false, error: 'Admin user not found' });
    }

    // Prevent self-demotion or self-deactivation
    if (target.id === req.admin.id) {
      if (role !== undefined && role !== 'super_admin') {
        return res.status(400).json({ ok: false, error: 'You cannot demote your own super_admin account' });
      }
      if (isActive === false) {
        return res.status(400).json({ ok: false, error: 'You cannot deactivate your own account' });
      }
    }

    // Ensure at least one active super_admin remains
    const demotingSuper = target.role === 'super_admin' && role !== undefined && role !== 'super_admin';
    const deactivatingSuper = target.role === 'super_admin' && target.isActive && isActive === false;
    if (demotingSuper || deactivatingSuper) {
      const otherActiveSupers = await prisma.adminUser.count({
        where: {
          role: 'super_admin',
          isActive: true,
          id: { not: target.id },
        },
      });
      if (otherActiveSupers === 0) {
        return res.status(400).json({
          ok: false,
          error: 'At least one active super_admin account must remain',
        });
      }
    }

    const shouldRevoke =
      Boolean(revokeSessions) ||
      (role !== undefined && role !== target.role) ||
      isActive === false;

    const data = {};
    if (name !== undefined) data.name = name;
    if (role !== undefined) data.role = role;
    if (isActive !== undefined) data.isActive = isActive;
    if (shouldRevoke) data.tokenVersion = { increment: 1 };

    const updated = await prisma.adminUser.update({
      where: { id: target.id },
      data,
      select: ADMIN_SAFE_SELECT,
    });

    const changes = [];
    if (name !== undefined && name !== target.name) changes.push(`name updated`);
    if (role !== undefined && role !== target.role) changes.push(`role ${target.role} -> ${role}`);
    if (isActive !== undefined && isActive !== target.isActive) changes.push(`active ${target.isActive} -> ${isActive}`);
    if (shouldRevoke) changes.push('sessions revoked');

    await recordAudit(req, {
      actorId: req.admin.id,
      actorEmail: req.admin.email,
      action: 'ADMIN_USER_UPDATED',
      resource: 'admin_user',
      resourceId: updated.id,
      summary: `${updated.email}: ${changes.join(', ') || 'updated'}`,
    });

    return res.json({
      ok: true,
      user: sanitizeUser(updated),
    });
  } catch (err) {
    return next(err);
  }
}
