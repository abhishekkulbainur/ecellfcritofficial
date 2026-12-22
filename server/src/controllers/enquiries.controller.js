import { prisma } from '../config/prisma.js';
import { recordAudit } from '../services/auditService.js';

export async function listEnquiries(req, res, next) {
  try {
    const { status, page, limit } = req.query;
    const where = {};
    if (status) where.status = status;

    const skip = (page - 1) * limit;

    const [total, enquiries] = await Promise.all([
      prisma.contactEnquiry.count({ where }),
      prisma.contactEnquiry.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          resolvedBy: { select: { id: true, name: true, email: true } },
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
      enquiries,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateEnquiry(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.contactEnquiry.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Enquiry not found' });
    }

    const data = { ...req.body };
    if (data.status === 'resolved' || data.status === 'archived') {
      data.resolvedById = req.admin.id;
      data.resolvedAt = new Date();
    } else if (data.status === 'new' || data.status === 'in_progress') {
      data.resolvedById = null;
      data.resolvedAt = null;
    }

    const updated = await prisma.contactEnquiry.update({
      where: { id },
      data,
      include: {
        resolvedBy: { select: { id: true, name: true, email: true } },
      },
    });

    await recordAudit(req, {
      action: 'ENQUIRY_UPDATED',
      resource: 'contact_enquiry',
      resourceId: updated.id,
      summary: `Updated enquiry from ${updated.email} -> ${updated.status}`,
    });

    return res.json({ ok: true, enquiry: updated });
  } catch (err) {
    return next(err);
  }
}

export async function deleteEnquiry(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.contactEnquiry.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Enquiry not found' });
    }

    await prisma.contactEnquiry.delete({ where: { id } });

    await recordAudit(req, {
      action: 'ENQUIRY_DELETED',
      resource: 'contact_enquiry',
      resourceId: id,
      summary: `Deleted enquiry from ${existing.email}`,
    });

    return res.json({ ok: true, deletedId: id });
  } catch (err) {
    return next(err);
  }
}
