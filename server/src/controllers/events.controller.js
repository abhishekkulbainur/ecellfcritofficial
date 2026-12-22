import { prisma } from '../config/prisma.js';
import { recordAudit } from '../services/auditService.js';
import { safeDeleteMedia } from '../services/cloudinaryService.js';
import { toSlug } from '../validators/content.validators.js';

export async function listEvents(_req, res, next) {
  try {
    const events = await prisma.event.findMany({
      orderBy: [{ status: 'asc' }, { displayOrder: 'asc' }, { date: 'asc' }],
    });
    return res.json({ ok: true, events });
  } catch (err) {
    return next(err);
  }
}

export async function createEvent(req, res, next) {
  try {
    const data = { ...req.body };
    const slug = data.slug || `${toSlug(data.title, 'event')}-${Date.now().toString(36)}`;

    const existingSlug = await prisma.event.findUnique({ where: { slug } });
    if (existingSlug) {
      return res.status(409).json({ ok: false, error: 'An event with this slug already exists' });
    }

    const created = await prisma.event.create({
      data: {
        ...data,
        slug,
        registrationMode: 'external', // Keep external registration URLs only
      },
    });

    await recordAudit(req, {
      action: 'EVENT_CREATED',
      resource: 'event',
      resourceId: created.id,
      summary: `Created ${created.status} event "${created.title}"`,
    });

    return res.status(201).json({ ok: true, event: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateEvent(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Event not found' });
    }

    if (req.body.slug && req.body.slug !== existing.slug) {
      const conflict = await prisma.event.findUnique({ where: { slug: req.body.slug } });
      if (conflict) {
        return res.status(409).json({ ok: false, error: 'An event with this slug already exists' });
      }
    }

    const updated = await prisma.event.update({
      where: { id },
      data: req.body,
    });

    if (
      req.body.posterPublicId !== undefined &&
      existing.posterPublicId &&
      existing.posterPublicId !== updated.posterPublicId
    ) {
      await safeDeleteMedia(existing.posterPublicId, { resourceType: 'image', excludeId: id });
    }

    await recordAudit(req, {
      action: 'EVENT_UPDATED',
      resource: 'event',
      resourceId: updated.id,
      summary: `Updated event "${updated.title}"`,
    });

    return res.json({ ok: true, event: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Event not found' });
    }

    await prisma.event.delete({ where: { id } });

    if (existing.posterPublicId) {
      await safeDeleteMedia(existing.posterPublicId, { resourceType: 'image', excludeId: id });
    }

    await recordAudit(req, {
      action: 'EVENT_DELETED',
      resource: 'event',
      resourceId: id,
      summary: `Deleted event "${existing.title}"`,
    });

    return res.json({ ok: true, deletedId: id });
  } catch (err) {
    if (err.code === 'P2003') {
      return res.status(409).json({
        ok: false,
        error: 'Cannot delete event because registrations reference it. Unpublish it instead.',
      });
    }
    return next(err);
  }
}
