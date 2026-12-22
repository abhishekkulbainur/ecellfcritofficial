import { prisma } from '../config/prisma.js';
import { recordAudit } from '../services/auditService.js';
import { safeDeleteMedia } from '../services/cloudinaryService.js';
import { toSlug } from '../validators/content.validators.js';

export async function listDepartments(_req, res, next) {
  try {
    const departments = await prisma.department.findMany({
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return res.json({ ok: true, departments });
  } catch (err) {
    return next(err);
  }
}

export async function createDepartment(req, res, next) {
  try {
    const data = { ...req.body };
    const slug = data.slug || toSlug(data.name, 'dept');

    const conflict = await prisma.department.findUnique({ where: { slug } });
    if (conflict) {
      return res.status(409).json({ ok: false, error: 'A department with this slug already exists' });
    }

    const created = await prisma.department.create({ data: { ...data, slug } });

    await recordAudit(req, {
      action: 'DEPARTMENT_CREATED',
      resource: 'department',
      resourceId: created.id,
      summary: `Created department "${created.name}"`,
    });

    return res.status(201).json({ ok: true, department: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateDepartment(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.department.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Department not found' });
    }

    if (req.body.slug && req.body.slug !== existing.slug) {
      const conflict = await prisma.department.findUnique({ where: { slug: req.body.slug } });
      if (conflict) {
        return res.status(409).json({ ok: false, error: 'A department with this slug already exists' });
      }
    }

    const updated = await prisma.department.update({ where: { id }, data: req.body });

    await recordAudit(req, {
      action: 'DEPARTMENT_UPDATED',
      resource: 'department',
      resourceId: updated.id,
      summary: `Updated department "${updated.name}"`,
    });

    return res.json({ ok: true, department: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteDepartment(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.department.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Department not found' });
    }

    await prisma.department.delete({ where: { id } });

    await recordAudit(req, {
      action: 'DEPARTMENT_DELETED',
      resource: 'department',
      resourceId: id,
      summary: `Deleted department "${existing.name}"`,
    });

    return res.json({ ok: true, deletedId: id });
  } catch (err) {
    return next(err);
  }
}

export async function listTeamMembers(_req, res, next) {
  try {
    const members = await prisma.teamMember.findMany({
      orderBy: [{ group: 'asc' }, { displayOrder: 'asc' }, { createdAt: 'asc' }],
      include: { departmentRef: { select: { id: true, slug: true, name: true } } },
    });
    return res.json({ ok: true, members });
  } catch (err) {
    return next(err);
  }
}

export async function createTeamMember(req, res, next) {
  try {
    if (req.body.departmentId) {
      const dept = await prisma.department.findUnique({ where: { id: req.body.departmentId } });
      if (!dept) {
        return res.status(400).json({ ok: false, error: 'Referenced department does not exist' });
      }
    }

    const created = await prisma.teamMember.create({
      data: req.body,
      include: { departmentRef: { select: { id: true, slug: true, name: true } } },
    });

    await recordAudit(req, {
      action: 'TEAM_MEMBER_CREATED',
      resource: 'team_member',
      resourceId: created.id,
      summary: `Added ${created.name} (${created.group})`,
    });

    return res.status(201).json({ ok: true, member: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateTeamMember(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.teamMember.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Team member not found' });
    }

    if (req.body.departmentId) {
      const dept = await prisma.department.findUnique({ where: { id: req.body.departmentId } });
      if (!dept) {
        return res.status(400).json({ ok: false, error: 'Referenced department does not exist' });
      }
    }

    const updated = await prisma.teamMember.update({
      where: { id },
      data: req.body,
      include: { departmentRef: { select: { id: true, slug: true, name: true } } },
    });

    if (
      req.body.photoPublicId !== undefined &&
      existing.photoPublicId &&
      existing.photoPublicId !== updated.photoPublicId
    ) {
      await safeDeleteMedia(existing.photoPublicId, { resourceType: 'image', excludeId: id });
    }

    await recordAudit(req, {
      action: 'TEAM_MEMBER_UPDATED',
      resource: 'team_member',
      resourceId: updated.id,
      summary: `Updated ${updated.name}`,
    });

    return res.json({ ok: true, member: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteTeamMember(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.teamMember.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Team member not found' });
    }

    await prisma.teamMember.delete({ where: { id } });

    if (existing.photoPublicId) {
      await safeDeleteMedia(existing.photoPublicId, { resourceType: 'image', excludeId: id });
    }

    await recordAudit(req, {
      action: 'TEAM_MEMBER_DELETED',
      resource: 'team_member',
      resourceId: id,
      summary: `Removed ${existing.name} from team`,
    });

    return res.json({ ok: true, deletedId: id });
  } catch (err) {
    return next(err);
  }
}
