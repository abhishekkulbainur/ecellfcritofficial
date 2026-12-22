import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireCsrf } from '../middleware/csrf.js';
import { adminApiLimiter } from '../middleware/rateLimit.js';
import { requirePermission, requireRole } from '../middleware/rbac.js';
import { handleSingleMediaUpload } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { invalidateSiteDataCache } from '../services/siteDataService.js';
import {
  auditQuerySchema,
  createAdminUserSchema,
  updateAdminUserSchema,
  uuidParamSchema,
} from '../validators/adminUser.validators.js';
import { enquiryQuerySchema, updateEnquirySchema } from '../validators/public.validators.js';
import {
  departmentCreateSchema,
  departmentUpdateSchema,
  eventCreateSchema,
  eventUpdateSchema,
  galleryCreateSchema,
  galleryUpdateSchema,
  initiativeCreateSchema,
  initiativeUpdateSchema,
  mediaDeleteSchema,
  roleCreateSchema,
  roleUpdateSchema,
  settingsUpdateSchema,
  sponsorGroupCreateSchema,
  sponsorGroupUpdateSchema,
  sponsorPartnerCreateSchema,
  sponsorPartnerUpdateSchema,
  startupCreateSchema,
  startupUpdateSchema,
  teamMemberCreateSchema,
  teamMemberUpdateSchema,
} from '../validators/content.validators.js';
import { getAdminOverview } from '../controllers/overview.controller.js';
import {
  createAdminUser,
  listAdminUsers,
  updateAdminUser,
} from '../controllers/adminUsers.controller.js';
import { listAuditLogs } from '../controllers/audit.controller.js';
import { deleteMedia, uploadMedia } from '../controllers/media.controller.js';
import {
  createEvent,
  deleteEvent,
  listEvents,
  updateEvent,
} from '../controllers/events.controller.js';
import {
  createInitiative,
  deleteInitiative,
  listInitiatives,
  updateInitiative,
} from '../controllers/initiatives.controller.js';
import {
  createDepartment,
  createTeamMember,
  deleteDepartment,
  deleteTeamMember,
  listDepartments,
  listTeamMembers,
  updateDepartment,
  updateTeamMember,
} from '../controllers/team.controller.js';
import {
  createStartup,
  deleteStartup,
  listStartups,
  updateStartup,
} from '../controllers/startups.controller.js';
import {
  createSponsorGroup,
  createSponsorPartner,
  deleteSponsorGroup,
  deleteSponsorPartner,
  listSponsorGroups,
  listSponsorPartners,
  updateSponsorGroup,
  updateSponsorPartner,
} from '../controllers/sponsors.controller.js';
import {
  createGalleryItem,
  deleteGalleryItem,
  listGalleryItems,
  updateGalleryItem,
} from '../controllers/gallery.controller.js';
import {
  createRole,
  deleteRole,
  listRoles,
  updateRole,
} from '../controllers/recruitment.controller.js';
import { getSettings, updateSettings } from '../controllers/settings.controller.js';
import {
  deleteEnquiry,
  listEnquiries,
  updateEnquiry,
} from '../controllers/enquiries.controller.js';

const router = Router();

const canEditContent = requireRole('editor', 'admin', 'super_admin');
const canManageAdmin = requireRole('admin', 'super_admin');

// All /api/admin routes require valid authentication, rate limiting, and CSRF for mutations
router.use(adminApiLimiter, requireAuth, requireCsrf);

// Invalidate public site-data cache immediately after any successful admin content mutation
router.use((req, res, next) => {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    res.on('finish', () => {
      if (res.statusCode < 400) invalidateSiteDataCache();
    });
  }
  next();
});

// Overview
router.get('/overview', requirePermission('overview:read'), getAdminOverview);

// Cloudinary media upload & safe delete
router.post('/media/upload', canEditContent, handleSingleMediaUpload, uploadMedia);
router.delete('/media', canEditContent, validate({ body: mediaDeleteSchema }), deleteMedia);

// Events (external registerUrl only)
router.get('/events', canEditContent, listEvents);
router.post('/events', canEditContent, validate({ body: eventCreateSchema }), createEvent);
router.patch(
  '/events/:id',
  canEditContent,
  validate({ params: uuidParamSchema, body: eventUpdateSchema }),
  updateEvent
);
router.delete('/events/:id', canEditContent, validate({ params: uuidParamSchema }), deleteEvent);

// Initiatives
router.get('/initiatives', canEditContent, listInitiatives);
router.post(
  '/initiatives',
  canEditContent,
  validate({ body: initiativeCreateSchema }),
  createInitiative
);
router.patch(
  '/initiatives/:id',
  canEditContent,
  validate({ params: uuidParamSchema, body: initiativeUpdateSchema }),
  updateInitiative
);
router.delete(
  '/initiatives/:id',
  canEditContent,
  validate({ params: uuidParamSchema }),
  deleteInitiative
);

// Departments & Team Members
router.get('/departments', canEditContent, listDepartments);
router.post(
  '/departments',
  canEditContent,
  validate({ body: departmentCreateSchema }),
  createDepartment
);
router.patch(
  '/departments/:id',
  canEditContent,
  validate({ params: uuidParamSchema, body: departmentUpdateSchema }),
  updateDepartment
);
router.delete(
  '/departments/:id',
  canEditContent,
  validate({ params: uuidParamSchema }),
  deleteDepartment
);

router.get('/team', canEditContent, listTeamMembers);
router.post(
  '/team',
  canEditContent,
  validate({ body: teamMemberCreateSchema }),
  createTeamMember
);
router.patch(
  '/team/:id',
  canEditContent,
  validate({ params: uuidParamSchema, body: teamMemberUpdateSchema }),
  updateTeamMember
);
router.delete('/team/:id', canEditContent, validate({ params: uuidParamSchema }), deleteTeamMember);

// Startups
router.get('/startups', canEditContent, listStartups);
router.post('/startups', canEditContent, validate({ body: startupCreateSchema }), createStartup);
router.patch(
  '/startups/:id',
  canEditContent,
  validate({ params: uuidParamSchema, body: startupUpdateSchema }),
  updateStartup
);
router.delete('/startups/:id', canEditContent, validate({ params: uuidParamSchema }), deleteStartup);

// Sponsor & Partner Groups + Items
router.get('/sponsors/groups', canEditContent, listSponsorGroups);
router.post(
  '/sponsors/groups',
  canEditContent,
  validate({ body: sponsorGroupCreateSchema }),
  createSponsorGroup
);
router.patch(
  '/sponsors/groups/:id',
  canEditContent,
  validate({ params: uuidParamSchema, body: sponsorGroupUpdateSchema }),
  updateSponsorGroup
);
router.delete(
  '/sponsors/groups/:id',
  canEditContent,
  validate({ params: uuidParamSchema }),
  deleteSponsorGroup
);

router.get('/sponsors', canEditContent, listSponsorPartners);
router.post(
  '/sponsors',
  canEditContent,
  validate({ body: sponsorPartnerCreateSchema }),
  createSponsorPartner
);
router.patch(
  '/sponsors/:id',
  canEditContent,
  validate({ params: uuidParamSchema, body: sponsorPartnerUpdateSchema }),
  updateSponsorPartner
);
router.delete(
  '/sponsors/:id',
  canEditContent,
  validate({ params: uuidParamSchema }),
  deleteSponsorPartner
);

// Gallery
router.get('/gallery', canEditContent, listGalleryItems);
router.post('/gallery', canEditContent, validate({ body: galleryCreateSchema }), createGalleryItem);
router.patch(
  '/gallery/:id',
  canEditContent,
  validate({ params: uuidParamSchema, body: galleryUpdateSchema }),
  updateGalleryItem
);
router.delete(
  '/gallery/:id',
  canEditContent,
  validate({ params: uuidParamSchema }),
  deleteGalleryItem
);

// Recruitment Roles
router.get('/recruitment/roles', canEditContent, listRoles);
router.post(
  '/recruitment/roles',
  canEditContent,
  validate({ body: roleCreateSchema }),
  createRole
);
router.patch(
  '/recruitment/roles/:id',
  canEditContent,
  validate({ params: uuidParamSchema, body: roleUpdateSchema }),
  updateRole
);
router.delete(
  '/recruitment/roles/:id',
  canEditContent,
  validate({ params: uuidParamSchema }),
  deleteRole
);

// Site Settings (admin & super_admin)
router.get('/settings', canManageAdmin, getSettings);
router.patch('/settings', canManageAdmin, validate({ body: settingsUpdateSchema }), updateSettings);

// Contact Enquiries (admin & super_admin)
router.get(
  '/enquiries',
  canManageAdmin,
  validate({ query: enquiryQuerySchema }),
  listEnquiries
);
router.patch(
  '/enquiries/:id',
  canManageAdmin,
  validate({ params: uuidParamSchema, body: updateEnquirySchema }),
  updateEnquiry
);
router.delete(
  '/enquiries/:id',
  canManageAdmin,
  validate({ params: uuidParamSchema }),
  deleteEnquiry
);

// Admin users & audit logs (super_admin only — kept from Phase 2)
router.get('/users', requirePermission('users:read'), listAdminUsers);
router.post(
  '/users',
  requirePermission('users:write'),
  validate({ body: createAdminUserSchema }),
  createAdminUser
);
router.patch(
  '/users/:id',
  requirePermission('users:write'),
  validate({ params: uuidParamSchema, body: updateAdminUserSchema }),
  updateAdminUser
);
router.get(
  '/audit-logs',
  requirePermission('audit:read'),
  validate({ query: auditQuerySchema }),
  listAuditLogs
);

export default router;
