import { prisma } from '../config/prisma.js';
import { getPublicSiteData } from '../services/siteDataService.js';

export async function fetchPublicSiteData(_req, res, next) {
  try {
    const data = await getPublicSiteData();
    res.set('Cache-Control', 'no-store');
    return res.json({ ok: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function submitContactEnquiry(req, res, next) {
  try {
    const { name, email, subject, message } = req.body;

    const created = await prisma.contactEnquiry.create({
      data: {
        name,
        email,
        subject,
        message,
        status: 'new',
      },
      select: {
        id: true,
        name: true,
        subject: true,
        createdAt: true,
      },
    });

    return res.status(201).json({
      ok: true,
      message: 'Your message has been received. We will reply soon.',
      enquiry: created,
    });
  } catch (err) {
    return next(err);
  }
}
