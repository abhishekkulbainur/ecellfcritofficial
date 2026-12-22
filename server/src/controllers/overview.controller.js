import { prisma } from '../config/prisma.js';
import { getPermissionsForRole } from '../middleware/rbac.js';

export async function getAdminOverview(req, res, next) {
  try {
    const perms = getPermissionsForRole(req.admin.role);

    const [
      upcomingEvents,
      pastEvents,
      initiatives,
      teamMembers,
      startups,
      sponsorsAndPartners,
      galleryItems,
      openRoles,
    ] = await Promise.all([
      prisma.event.count({ where: { status: 'upcoming', isPublished: true } }),
      prisma.event.count({ where: { status: 'past', isPublished: true } }),
      prisma.initiative.count({ where: { isPublished: true } }),
      prisma.teamMember.count({ where: { isActive: true } }),
      prisma.startup.count({ where: { isPublished: true } }),
      prisma.sponsorPartner.count({ where: { isPublished: true } }),
      prisma.galleryItem.count({ where: { isPublished: true } }),
      prisma.recruitmentRole.count({ where: { isOpen: true } }),
    ]);

    const overview = {
      content: {
        upcomingEvents,
        pastEvents,
        initiatives,
        teamMembers,
        startups,
        sponsorsAndPartners,
        galleryItems,
        openRoles,
      },
    };

    // Only expose submission counts to admin / super_admin
    if (perms.includes('submissions:read')) {
      const [newEnquiries, totalEnquiries, newApplications, totalApplications, totalRegistrations] =
        await Promise.all([
          prisma.contactEnquiry.count({ where: { status: 'new' } }),
          prisma.contactEnquiry.count(),
          prisma.recruitmentApplication.count({ where: { status: 'new' } }),
          prisma.recruitmentApplication.count(),
          prisma.eventRegistration.count(),
        ]);

      overview.submissions = {
        newEnquiries,
        totalEnquiries,
        newApplications,
        totalApplications,
        totalRegistrations,
      };
    }

    // Only expose admin user count & recent audit trail to super_admin
    if (perms.includes('users:read') && perms.includes('audit:read')) {
      const [activeAdmins, recentAudit] = await Promise.all([
        prisma.adminUser.count({ where: { isActive: true } }),
        prisma.auditLog.findMany({
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: {
            id: true,
            actorEmail: true,
            action: true,
            resource: true,
            summary: true,
            createdAt: true,
          },
        }),
      ]);

      overview.security = { activeAdmins, recentAudit };
    }

    return res.json({
      ok: true,
      user: req.admin,
      permissions: perms,
      overview,
    });
  } catch (err) {
    return next(err);
  }
}
