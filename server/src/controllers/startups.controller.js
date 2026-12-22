import { prisma } from '../config/prisma.js';
import { recordAudit } from '../services/auditService.js';
import { safeDeleteMedia } from '../services/cloudinaryService.js';
import { toSlug } from '../validators/content.validators.js';

export async function listStartups(_req, res, next) {
  try {
    const startups = await prisma.startup.findMany({
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return res.json({ ok: true, startups });
  } catch (err) {
    return next(err);
  }
}

export async function createStartup(req, res, next) {
  try {
    const data = { ...req.body };
    const slug = data.slug || `${toSlug(data.name, 'startup')}-${Date.now().toString(36)}`;

    const conflict = await prisma.startup.findUnique({ where: { slug } });
    if (conflict) {
      return res.status(409).json({ ok: false, error: 'A startup with this slug already exists' });
    }

    const created = await prisma.startup.create({ data: { ...data, slug } });

    await recordAudit(req, {
      action: 'STARTUP_CREATED',
      resource: 'startup',
      resourceId: created.id,
      summary: `Created startup "${created.name}"`,
    });

    return res.status(201).json({ ok: true, startup: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateStartup(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.startup.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Startup not found' });
    }

    if (req.body.slug && req.body.slug !== existing.slug) {
      const conflict = await prisma.startup.findUnique({ where: { slug: req.body.slug } });
      if (conflict) {
        return res.status(409).json({ ok: false, error: 'A startup with this slug already exists' });
      }
    }

    const updated = await prisma.startup.update({ where: { id }, data: req.body });

    if (
      req.body.logoPublicId !== undefined &&
      existing.logoPublicId &&
      existing.logoPublicId !== updated.logoPublicId
    ) {
      await safeDeleteMedia(existing.logoPublicId, { resourceType: 'image', excludeId: id });
    }

    await recordAudit(req, {
      action: 'STARTUP_UPDATED',
      resource: 'startup',
      resourceId: updated.id,
      summary: `Updated startup "${updated.name}"`,
    });

    return res.json({ ok: true, startup: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteStartup(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.startup.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Startup not found' });
    }

    await prisma.startup.delete({ where: { id } });

    if (existing.logoPublicId) {
      await safeDeleteMedia(existing.logoPublicId, { resourceType: 'image', excludeId: id });
    }

    await recordAudit(req, {
      action: 'STARTUP_DELETED',
      resource: 'startup',
      resourceId: id,
      summary: `Deleted startup "${existing.name}"`,
    });

    return res.json({ ok: true, deletedId: id });
  } catch (err) {
    return next(err);
  }
}
