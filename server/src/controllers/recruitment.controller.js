import { prisma } from '../config/prisma.js';
import { recordAudit } from '../services/auditService.js';
import { toSlug } from '../validators/content.validators.js';

export async function listRoles(_req, res, next) {
  try {
    const roles = await prisma.recruitmentRole.findMany({
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      include: { departmentRef: { select: { id: true, slug: true, name: true } } },
    });
    return res.json({ ok: true, roles });
  } catch (err) {
    return next(err);
  }
}

export async function createRole(req, res, next) {
  try {
    const data = { ...req.body };
    const slug = data.slug || `${toSlug(data.title, 'role')}-${Date.now().toString(36)}`;

    const conflict = await prisma.recruitmentRole.findUnique({ where: { slug } });
    if (conflict) {
      return res.status(409).json({ ok: false, error: 'A recruitment role with this slug already exists' });
    }

    if (data.departmentId) {
      const dept = await prisma.department.findUnique({ where: { id: data.departmentId } });
      if (!dept) {
        return res.status(400).json({ ok: false, error: 'Referenced department does not exist' });
      }
    }

    const created = await prisma.recruitmentRole.create({
      data: { ...data, slug },
      include: { departmentRef: { select: { id: true, slug: true, name: true } } },
    });

    await recordAudit(req, {
      action: 'ROLE_CREATED',
      resource: 'recruitment_role',
      resourceId: created.id,
      summary: `Created role "${created.title}" (${created.departmentName})`,
    });

    return res.status(201).json({ ok: true, role: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateRole(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.recruitmentRole.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Recruitment role not found' });
    }

    if (req.body.slug && req.body.slug !== existing.slug) {
      const conflict = await prisma.recruitmentRole.findUnique({ where: { slug: req.body.slug } });
      if (conflict) {
        return res.status(409).json({ ok: false, error: 'A recruitment role with this slug already exists' });
      }
    }

    if (req.body.departmentId) {
      const dept = await prisma.department.findUnique({ where: { id: req.body.departmentId } });
      if (!dept) {
        return res.status(400).json({ ok: false, error: 'Referenced department does not exist' });
      }
    }

    const updated = await prisma.recruitmentRole.update({
      where: { id },
      data: req.body,
      include: { departmentRef: { select: { id: true, slug: true, name: true } } },
    });

    await recordAudit(req, {
      action: 'ROLE_UPDATED',
      resource: 'recruitment_role',
      resourceId: updated.id,
      summary: `Updated role "${updated.title}"`,
    });

    return res.json({ ok: true, role: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteRole(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.recruitmentRole.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Recruitment role not found' });
    }

    await prisma.recruitmentRole.delete({ where: { id } });

    await recordAudit(req, {
      action: 'ROLE_DELETED',
      resource: 'recruitment_role',
      resourceId: id,
      summary: `Deleted role "${existing.title}"`,
    });

    return res.json({ ok: true, deletedId: id });
  } catch (err) {
    if (err.code === 'P2003') {
      return res.status(409).json({
        ok: false,
        error: 'Cannot delete role because applications reference it. Close it instead.',
      });
    }
    return next(err);
  }
}
