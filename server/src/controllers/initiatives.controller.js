import { prisma } from '../config/prisma.js';
import { recordAudit } from '../services/auditService.js';
import { safeDeleteMedia } from '../services/cloudinaryService.js';
import { toSlug } from '../validators/content.validators.js';

export async function listInitiatives(_req, res, next) {
  try {
    const initiatives = await prisma.initiative.findMany({
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return res.json({ ok: true, initiatives });
  } catch (err) {
    return next(err);
  }
}

export async function createInitiative(req, res, next) {
  try {
    const data = { ...req.body };
    const slug = data.slug || `${toSlug(data.name, 'initiative')}-${Date.now().toString(36)}`;

    const existingSlug = await prisma.initiative.findUnique({ where: { slug } });
    if (existingSlug) {
      return res.status(409).json({ ok: false, error: 'An initiative with this slug already exists' });
    }

    const created = await prisma.initiative.create({ data: { ...data, slug } });

    await recordAudit(req, {
      action: 'INITIATIVE_CREATED',
      resource: 'initiative',
      resourceId: created.id,
      summary: `Created initiative "${created.name}"`,
    });

    return res.status(201).json({ ok: true, initiative: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateInitiative(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.initiative.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Initiative not found' });
    }

    if (req.body.slug && req.body.slug !== existing.slug) {
      const conflict = await prisma.initiative.findUnique({ where: { slug: req.body.slug } });
      if (conflict) {
        return res.status(409).json({ ok: false, error: 'An initiative with this slug already exists' });
      }
    }

    const updated = await prisma.initiative.update({ where: { id }, data: req.body });

    if (
      req.body.imagePublicId !== undefined &&
      existing.imagePublicId &&
      existing.imagePublicId !== updated.imagePublicId
    ) {
      await safeDeleteMedia(existing.imagePublicId, { resourceType: 'image', excludeId: id });
    }

    await recordAudit(req, {
      action: 'INITIATIVE_UPDATED',
      resource: 'initiative',
      resourceId: updated.id,
      summary: `Updated initiative "${updated.name}"`,
    });

    return res.json({ ok: true, initiative: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteInitiative(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.initiative.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Initiative not found' });
    }

    await prisma.initiative.delete({ where: { id } });

    if (existing.imagePublicId) {
      await safeDeleteMedia(existing.imagePublicId, { resourceType: 'image', excludeId: id });
    }

    await recordAudit(req, {
      action: 'INITIATIVE_DELETED',
      resource: 'initiative',
      resourceId: id,
      summary: `Deleted initiative "${existing.name}"`,
    });

    return res.json({ ok: true, deletedId: id });
  } catch (err) {
    return next(err);
  }
}
