import { z } from 'zod';

// Allows "", null, local "/images/..." paths, or http(s):// URLs; rejects javascript:/data: XSS
const safeUrlOrEmpty = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v === '' || v.startsWith('/images/') || /^https?:\/\//i.test(v),
    'URL must start with https://, http://, or /images/'
  );

const nullableSafeUrl = z
  .union([safeUrlOrEmpty, z.null()])
  .optional()
  .transform((v) => (v === '' ? null : v));

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2)
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must contain lowercase letters, numbers, and hyphens only');

export function toSlug(text, fallbackPrefix = 'item') {
  const base = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  return base || `${fallbackPrefix}-${Date.now()}`;
}

/* ---- Events (external registerUrl only; no internal registrations) ---- */
const speakerSchema = z.object({
  name: z.string().trim().min(1).max(120),
  role: z.string().trim().max(160).default(''),
});

export const eventCreateSchema = z
  .object({
    slug: slugSchema.optional(),
    status: z.enum(['upcoming', 'past']).default('upcoming'),
    title: z.string().trim().min(2).max(160),
    category: z.string().trim().min(2).max(80),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format'),
    time: z.string().trim().min(1).max(80),
    venue: z.string().trim().min(1).max(200),
    speakers: z.array(speakerSchema).default([]),
    description: z.string().trim().min(4).max(2000),
    details: z.array(z.string().trim().min(1).max(2000)).default([]),
    poster: nullableSafeUrl,
    posterPublicId: z.string().trim().max(240).nullable().optional(),
    registerUrl: safeUrlOrEmpty.default(''),
    placeholder: z.boolean().default(false),
    displayOrder: z.coerce.number().int().min(0).default(0),
    isPublished: z.boolean().default(true),
  })
  .strict();

export const eventUpdateSchema = eventCreateSchema.partial().refine(
  (d) => Object.keys(d).length > 0,
  { message: 'Provide at least one field to update' }
);

/* ---- Initiatives ---- */
export const initiativeCreateSchema = z
  .object({
    slug: slugSchema.optional(),
    name: z.string().trim().min(2).max(120),
    icon: z.string().trim().min(1).max(60).default('Lightbulb'),
    featured: z.boolean().default(false),
    summary: z.string().trim().min(4).max(500),
    description: z.string().trim().min(4).max(3000),
    purpose: z.string().trim().min(2).max(500),
    audience: z.string().trim().min(2).max(300),
    highlights: z.array(z.string().trim().min(1).max(300)).default([]),
    image: nullableSafeUrl,
    imagePublicId: z.string().trim().max(240).nullable().optional(),
    placeholder: z.boolean().default(false),
    displayOrder: z.coerce.number().int().min(0).default(0),
    isPublished: z.boolean().default(true),
  })
  .strict();

export const initiativeUpdateSchema = initiativeCreateSchema.partial().refine(
  (d) => Object.keys(d).length > 0,
  { message: 'Provide at least one field to update' }
);

/* ---- Departments & Team ---- */
export const departmentCreateSchema = z
  .object({
    slug: slugSchema.optional(),
    name: z.string().trim().min(2).max(120),
    displayOrder: z.coerce.number().int().min(0).default(0),
    isActive: z.boolean().default(true),
  })
  .strict();

export const departmentUpdateSchema = departmentCreateSchema.partial().refine(
  (d) => Object.keys(d).length > 0,
  { message: 'Provide at least one field to update' }
);

export const teamMemberCreateSchema = z
  .object({
    group: z.enum(['faculty', 'core', 'department_head', 'department_member']),
    departmentId: z.string().uuid().nullable().optional(),
    name: z.string().trim().min(2).max(120),
    designation: z.string().trim().min(2).max(120),
    departmentLabel: z.string().trim().max(120).default(''),
    bio: z.string().trim().max(600).default(''),
    photo: nullableSafeUrl,
    photoPublicId: z.string().trim().max(240).nullable().optional(),
    linkedin: safeUrlOrEmpty.default(''),
    email: z.union([z.string().trim().toLowerCase().email(), z.literal('')]).default(''),
    phone: z.string().trim().max(40).default(''),
    placeholder: z.boolean().default(false),
    displayOrder: z.coerce.number().int().min(0).default(0),
    isActive: z.boolean().default(true),
  })
  .strict();

export const teamMemberUpdateSchema = teamMemberCreateSchema.partial().refine(
  (d) => Object.keys(d).length > 0,
  { message: 'Provide at least one field to update' }
);

/* ---- Startups ---- */
export const startupCreateSchema = z
  .object({
    slug: slugSchema.optional(),
    name: z.string().trim().min(2).max(140),
    logo: nullableSafeUrl,
    logoPublicId: z.string().trim().max(240).nullable().optional(),
    domain: z.string().trim().min(2).max(80),
    status: z.string().trim().min(2).max(80),
    founders: z.array(z.string().trim().min(1).max(120)).min(1),
    description: z.string().trim().min(4).max(1500),
    achievement: z.string().trim().max(300).default(''),
    website: safeUrlOrEmpty.default(''),
    socials: z
      .object({
        linkedin: safeUrlOrEmpty.optional(),
        instagram: safeUrlOrEmpty.optional(),
        x: safeUrlOrEmpty.optional(),
        youtube: safeUrlOrEmpty.optional(),
        facebook: safeUrlOrEmpty.optional(),
        github: safeUrlOrEmpty.optional(),
      })
      .default({}),
    placeholder: z.boolean().default(false),
    displayOrder: z.coerce.number().int().min(0).default(0),
    isPublished: z.boolean().default(true),
  })
  .strict();

export const startupUpdateSchema = startupCreateSchema.partial().refine(
  (d) => Object.keys(d).length > 0,
  { message: 'Provide at least one field to update' }
);

/* ---- Sponsors & Partners ---- */
export const sponsorGroupCreateSchema = z
  .object({
    kind: z.enum(['sponsor', 'partner']),
    name: z.string().trim().min(2).max(100),
    size: z.enum(['lg', 'md', 'sm']).default('md'),
    icon: z.string().trim().max(60).default(''),
    displayOrder: z.coerce.number().int().min(0).default(0),
  })
  .strict();

export const sponsorGroupUpdateSchema = sponsorGroupCreateSchema.partial().refine(
  (d) => Object.keys(d).length > 0,
  { message: 'Provide at least one field to update' }
);

export const sponsorPartnerCreateSchema = z
  .object({
    groupId: z.string().uuid(),
    name: z.string().trim().min(2).max(140),
    logo: nullableSafeUrl,
    logoPublicId: z.string().trim().max(240).nullable().optional(),
    url: safeUrlOrEmpty.default(''),
    placeholder: z.boolean().default(false),
    displayOrder: z.coerce.number().int().min(0).default(0),
    isPublished: z.boolean().default(true),
  })
  .strict();

export const sponsorPartnerUpdateSchema = sponsorPartnerCreateSchema.partial().refine(
  (d) => Object.keys(d).length > 0,
  { message: 'Provide at least one field to update' }
);

/* ---- Gallery ---- */
export const galleryCreateSchema = z
  .object({
    slug: slugSchema.optional(),
    type: z.enum(['image', 'video']).default('image'),
    category: z.string().trim().min(2).max(80),
    src: nullableSafeUrl,
    srcPublicId: z.string().trim().max(240).nullable().optional(),
    videoSrc: nullableSafeUrl,
    videoPublicId: z.string().trim().max(240).nullable().optional(),
    embedUrl: nullableSafeUrl,
    ratio: z.enum(['4/3', '3/4', '1/1', '16/9']).default('4/3'),
    caption: z.string().trim().min(2).max(220),
    event: z.string().trim().max(160).default(''),
    placeholder: z.boolean().default(false),
    displayOrder: z.coerce.number().int().min(0).default(0),
    isPublished: z.boolean().default(true),
  })
  .strict();

export const galleryUpdateSchema = galleryCreateSchema.partial().refine(
  (d) => Object.keys(d).length > 0,
  { message: 'Provide at least one field to update' }
);

/* ---- Recruitment Roles ---- */
export const roleCreateSchema = z
  .object({
    slug: slugSchema.optional(),
    departmentId: z.string().uuid().nullable().optional(),
    departmentName: z.string().trim().min(2).max(100),
    icon: z.string().trim().min(1).max(60).default('Briefcase'),
    title: z.string().trim().min(2).max(120),
    description: z.string().trim().min(4).max(600),
    skills: z.array(z.string().trim().min(1).max(60)).default([]),
    isOpen: z.boolean().default(true),
    placeholder: z.boolean().default(false),
    displayOrder: z.coerce.number().int().min(0).default(0),
  })
  .strict();

export const roleUpdateSchema = roleCreateSchema.partial().refine(
  (d) => Object.keys(d).length > 0,
  { message: 'Provide at least one field to update' }
);

/* ---- Site Settings ---- */
export const settingsUpdateSchema = z
  .object({
    showPlaceholderTags: z.boolean().optional(),
    brandShortName: z.string().trim().min(1).max(80).optional(),
    brandFullName: z.string().trim().min(1).max(140).optional(),
    brandCollegeName: z.string().trim().min(1).max(180).optional(),
    brandTagline: z.string().trim().max(240).optional(),
    brandLogo: nullableSafeUrl,
    brandLogoPubId: z.string().trim().max(240).nullable().optional(),
    partnerLogo: nullableSafeUrl,
    partnerLogoPubId: z.string().trim().max(240).nullable().optional(),
    heroHeadline: z.string().trim().min(2).max(300).optional(),
    heroIntroduction: z.string().trim().min(2).max(1000).optional(),
    heroPrimaryLabel: z.string().trim().min(1).max(80).optional(),
    heroPrimaryTarget: z.string().trim().min(1).max(80).optional(),
    heroSecondaryLabel: z.string().trim().min(1).max(80).optional(),
    heroSecondaryTarget: z.string().trim().min(1).max(80).optional(),
    introTitle: z.string().trim().min(2).max(200).optional(),
    introText: z.string().trim().min(2).max(1500).optional(),
    introPoints: z
      .array(
        z.object({
          icon: z.string().trim().min(1).max(60),
          title: z.string().trim().min(1).max(120),
          text: z.string().trim().min(1).max(400),
        })
      )
      .optional(),
    stats: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(60),
          value: z.coerce.number().int().min(0),
          suffix: z.string().trim().max(10).default(''),
          label: z.string().trim().min(1).max(120),
          placeholder: z.boolean().default(false),
        })
      )
      .optional(),
    socials: z
      .array(
        z.object({
          platform: z.enum(['linkedin', 'instagram', 'x', 'youtube', 'facebook', 'github']),
          label: z.string().trim().min(1).max(40),
          url: safeUrlOrEmpty.default(''),
        })
      )
      .optional(),
    aboutFoundedYear: z.string().trim().min(2).max(32).optional(),
    aboutStory: z.array(z.string().trim().min(1).max(2000)).optional(),
    aboutVision: z.string().trim().min(2).max(1000).optional(),
    aboutMission: z.string().trim().min(2).max(1000).optional(),
    aboutObjectives: z
      .array(
        z.object({
          icon: z.string().trim().min(1).max(60),
          title: z.string().trim().min(1).max(120),
          text: z.string().trim().min(1).max(400),
        })
      )
      .optional(),
    collegeName: z.string().trim().min(2).max(180).optional(),
    collegeDescription: z.string().trim().min(2).max(1500).optional(),
    collegePoints: z.array(z.string().trim().min(1).max(300)).optional(),
    collegeWebsiteUrl: safeUrlOrEmpty.optional(),
    recruitmentIsOpen: z.boolean().optional(),
    recruitmentIntro: z.string().trim().min(2).max(1500).optional(),
    recruitmentDeadline: z.string().trim().max(160).optional(),
    applicationFormUrl: safeUrlOrEmpty.optional(),
    recruitmentEligibility: z.array(z.string().trim().min(1).max(300)).optional(),
    recruitmentSkills: z.array(z.string().trim().min(1).max(200)).optional(),
    recruitmentProcess: z
      .array(
        z.object({
          title: z.string().trim().min(1).max(120),
          description: z.string().trim().min(1).max(500),
        })
      )
      .optional(),
    contactEmail: z.string().trim().toLowerCase().email().max(160).optional(),
    contactPhone: z.string().trim().max(40).optional(),
    contactAddress: z.array(z.string().trim().min(1).max(200)).optional(),
    mapEmbedUrl: safeUrlOrEmpty.optional(),
    mapLink: safeUrlOrEmpty.optional(),
    enquiryTypes: z.array(z.string().trim().min(1).max(120)).optional(),
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: 'Provide at least one settings field to update',
  });

/* ---- Media delete ---- */
export const mediaDeleteSchema = z
  .object({
    publicId: z.string().trim().min(1).max(240),
    resourceType: z.enum(['image', 'video']).default('image'),
  })
  .strict();
