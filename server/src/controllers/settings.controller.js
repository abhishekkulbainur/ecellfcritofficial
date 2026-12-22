import { prisma } from '../config/prisma.js';
import { recordAudit } from '../services/auditService.js';
import { safeDeleteMedia } from '../services/cloudinaryService.js';

export async function getSettings(_req, res, next) {
  try {
    const settings = await prisma.siteSettings.findUnique({ where: { key: 'default' } });
    if (!settings) {
      return res.status(404).json({ ok: false, error: 'Site settings not initialized' });
    }
    return res.json({ ok: true, settings });
  } catch (err) {
    return next(err);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const existing = await prisma.siteSettings.findUnique({ where: { key: 'default' } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Site settings not initialized' });
    }

    const updated = await prisma.siteSettings.update({
      where: { key: 'default' },
      data: {
        ...req.body,
        updatedById: req.admin.id,
      },
    });

    if (
      req.body.brandLogoPubId !== undefined &&
      existing.brandLogoPubId &&
      existing.brandLogoPubId !== updated.brandLogoPubId
    ) {
      await safeDeleteMedia(existing.brandLogoPubId, {
        resourceType: 'image',
        excludeId: existing.id,
      });
    }

    if (
      req.body.partnerLogoPubId !== undefined &&
      existing.partnerLogoPubId &&
      existing.partnerLogoPubId !== updated.partnerLogoPubId
    ) {
      await safeDeleteMedia(existing.partnerLogoPubId, {
        resourceType: 'image',
        excludeId: existing.id,
      });
    }

    await recordAudit(req, {
      action: 'SETTINGS_UPDATED',
      resource: 'site_settings',
      resourceId: updated.id,
      summary: `Updated fields: ${Object.keys(req.body).join(', ')}`,
    });

    return res.json({ ok: true, settings: updated });
  } catch (err) {
    return next(err);
  }
}
