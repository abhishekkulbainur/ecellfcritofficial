import { prisma } from '../config/prisma.js';
import { recordAudit } from '../services/auditService.js';
import { safeDeleteMedia } from '../services/cloudinaryService.js';

export async function listSponsorGroups(_req, res, next) {
  try {
    const groups = await prisma.sponsorPartnerGroup.findMany({
      orderBy: [{ kind: 'asc' }, { displayOrder: 'asc' }, { createdAt: 'asc' }],
      include: {
        items: { orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }] },
      },
    });
    return res.json({ ok: true, groups });
  } catch (err) {
    return next(err);
  }
}

export async function createSponsorGroup(req, res, next) {
  try {
    const conflict = await prisma.sponsorPartnerGroup.findUnique({
      where: { kind_name: { kind: req.body.kind, name: req.body.name } },
    });
    if (conflict) {
      return res.status(409).json({ ok: false, error: 'A group with this kind and name already exists' });
    }

    const created = await prisma.sponsorPartnerGroup.create({ data: req.body });

    await recordAudit(req, {
      action: 'SPONSOR_GROUP_CREATED',
      resource: 'sponsor_group',
      resourceId: created.id,
      summary: `Created ${created.kind} group "${created.name}"`,
    });

    return res.status(201).json({ ok: true, group: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateSponsorGroup(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.sponsorPartnerGroup.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Sponsor/partner group not found' });
    }

    const nextKind = req.body.kind ?? existing.kind;
    const nextName = req.body.name ?? existing.name;
    if (nextKind !== existing.kind || nextName !== existing.name) {
      const conflict = await prisma.sponsorPartnerGroup.findUnique({
        where: { kind_name: { kind: nextKind, name: nextName } },
      });
      if (conflict) {
        return res.status(409).json({ ok: false, error: 'A group with this kind and name already exists' });
      }
    }

    const updated = await prisma.sponsorPartnerGroup.update({ where: { id }, data: req.body });

    await recordAudit(req, {
      action: 'SPONSOR_GROUP_UPDATED',
      resource: 'sponsor_group',
      resourceId: updated.id,
      summary: `Updated ${updated.kind} group "${updated.name}"`,
    });

    return res.json({ ok: true, group: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteSponsorGroup(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.sponsorPartnerGroup.findUnique({
      where: { id },
      include: { items: { select: { id: true, logoPublicId: true } } },
    });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Sponsor/partner group not found' });
    }

    await prisma.sponsorPartnerGroup.delete({ where: { id } });

    for (const item of existing.items) {
      if (item.logoPublicId) {
        await safeDeleteMedia(item.logoPublicId, { resourceType: 'image', excludeId: item.id });
      }
    }

    await recordAudit(req, {
      action: 'SPONSOR_GROUP_DELETED',
      resource: 'sponsor_group',
      resourceId: id,
      summary: `Deleted ${existing.kind} group "${existing.name}"`,
    });

    return res.json({ ok: true, deletedId: id });
  } catch (err) {
    return next(err);
  }
}

export async function listSponsorPartners(_req, res, next) {
  try {
    const items = await prisma.sponsorPartner.findMany({
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      include: { group: true },
    });
    return res.json({ ok: true, items });
  } catch (err) {
    return next(err);
  }
}

export async function createSponsorPartner(req, res, next) {
  try {
    const group = await prisma.sponsorPartnerGroup.findUnique({ where: { id: req.body.groupId } });
    if (!group) {
      return res.status(400).json({ ok: false, error: 'Referenced sponsor/partner group does not exist' });
    }

    const created = await prisma.sponsorPartner.create({
      data: req.body,
      include: { group: true },
    });

    await recordAudit(req, {
      action: 'SPONSOR_PARTNER_CREATED',
      resource: 'sponsor_partner',
      resourceId: created.id,
      summary: `Added "${created.name}" to ${group.name}`,
    });

    return res.status(201).json({ ok: true, item: created });
  } catch (err) {
    return next(err);
  }
}

export async function updateSponsorPartner(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.sponsorPartner.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Sponsor/partner item not found' });
    }

    if (req.body.groupId) {
      const group = await prisma.sponsorPartnerGroup.findUnique({ where: { id: req.body.groupId } });
      if (!group) {
        return res.status(400).json({ ok: false, error: 'Referenced sponsor/partner group does not exist' });
      }
    }

    const updated = await prisma.sponsorPartner.update({
      where: { id },
      data: req.body,
      include: { group: true },
    });

    if (
      req.body.logoPublicId !== undefined &&
      existing.logoPublicId &&
      existing.logoPublicId !== updated.logoPublicId
    ) {
      await safeDeleteMedia(existing.logoPublicId, { resourceType: 'image', excludeId: id });
    }

    await recordAudit(req, {
      action: 'SPONSOR_PARTNER_UPDATED',
      resource: 'sponsor_partner',
      resourceId: updated.id,
      summary: `Updated "${updated.name}"`,
    });

    return res.json({ ok: true, item: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteSponsorPartner(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.sponsorPartner.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Sponsor/partner item not found' });
    }

    await prisma.sponsorPartner.delete({ where: { id } });

    if (existing.logoPublicId) {
      await safeDeleteMedia(existing.logoPublicId, { resourceType: 'image', excludeId: id });
    }

    await recordAudit(req, {
      action: 'SPONSOR_PARTNER_DELETED',
      resource: 'sponsor_partner',
      resourceId: id,
      summary: `Deleted "${existing.name}"`,
    });

    return res.json({ ok: true, deletedId: id });
  } catch (err) {
    return next(err);
  }
}
