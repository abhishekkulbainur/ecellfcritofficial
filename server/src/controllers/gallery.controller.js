import { prisma } from '../config/prisma.js';
import { recordAudit } from '../services/auditService.js';
import { safeDeleteMedia } from '../services/cloudinaryService.js';
import { toSlug } from '../validators/content.validators.js';

export async function listGalleryItems(_req, res, next) {
  try {
    const items = await prisma.galleryItem.findMany({
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return res.json({ ok: true, items });
  } catch (err) {
    return next(err);
  }
}

export async function createGalleryItem(req, res, next) {
  try {
    const data = { ...req.body };
    const slug = data.slug || `${toSlug(data.caption, 'gallery')}-${Date.now().toString(36)}`;

    const conflict = await prisma.galleryItem.findUnique({ where: { slug } });
    if (conflict) {
      return res.status(409).json({ ok: false, error: 'A gallery item with this slug already exists' });
    }

    const created = await prisma.galleryItem.create({ data: { ...data, slug } });

    await recordAudit(req, {
      action: 'GALLERY_ITEM_CREATED',
      resource: 'gallery',
      resourceId: created.id,
      summary: `Created gallery ${created.type} "${created.caption}"`,
    });

    return res.status(201).json({ ok: true, item: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateGalleryItem(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.galleryItem.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Gallery item not found' });
    }

    if (req.body.slug && req.body.slug !== existing.slug) {
      const conflict = await prisma.galleryItem.findUnique({ where: { slug: req.body.slug } });
      if (conflict) {
        return res.status(409).json({ ok: false, error: 'A gallery item with this slug already exists' });
      }
    }

    const updated = await prisma.galleryItem.update({ where: { id }, data: req.body });

    if (
      req.body.srcPublicId !== undefined &&
      existing.srcPublicId &&
      existing.srcPublicId !== updated.srcPublicId
    ) {
      await safeDeleteMedia(existing.srcPublicId, { resourceType: 'image', excludeId: id });
    }
    if (
      req.body.videoPublicId !== undefined &&
      existing.videoPublicId &&
      existing.videoPublicId !== updated.videoPublicId
    ) {
      await safeDeleteMedia(existing.videoPublicId, { resourceType: 'video', excludeId: id });
    }

    await recordAudit(req, {
      action: 'GALLERY_ITEM_UPDATED',
      resource: 'gallery',
      resourceId: updated.id,
      summary: `Updated gallery ${updated.type} "${updated.caption}"`,
    });

    return res.json({ ok: true, item: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteGalleryItem(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.galleryItem.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Gallery item not found' });
    }

    await prisma.galleryItem.delete({ where: { id } });

    if (existing.srcPublicId) {
      await safeDeleteMedia(existing.srcPublicId, { resourceType: 'image', excludeId: id });
    }
    if (existing.videoPublicId) {
      await safeDeleteMedia(existing.videoPublicId, { resourceType: 'video', excludeId: id });
    }

    await recordAudit(req, {
      action: 'GALLERY_ITEM_DELETED',
      resource: 'gallery',
      resourceId: id,
      summary: `Deleted gallery ${existing.type} "${existing.caption}"`,
    });

    return res.json({ ok: true, deletedId: id });
  } catch (err) {
    return next(err);
  }
}
