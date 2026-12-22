import { prisma } from '../config/prisma.js';

function mapTeamMember(m) {
  const person = {
    name: m.name,
    designation: m.designation,
    bio: m.bio,
    photo: m.photo || null,
    linkedin: m.linkedin || '',
    placeholder: m.placeholder,
  };
  if (m.departmentLabel) person.department = m.departmentLabel;
  if (m.email) person.email = m.email;
  if (m.phone) person.phone = m.phone;
  return person;
}

const CACHE_TTL_MS = 30_000;
let cachedPayload = null;
let cacheExpiresAt = 0;
let inflightPromise = null;

export function invalidateSiteDataCache() {
  cachedPayload = null;
  cacheExpiresAt = 0;
}

/**
 * Queries PostgreSQL in small batches (keeps Supabase Session Pooler connections low)
 * and returns a JSON payload matching the exact shape of src/data/ecellData.js.
 */
export async function getPublicSiteData() {
  const now = Date.now();
  if (cachedPayload && now < cacheExpiresAt) {
    return cachedPayload;
  }
  if (!inflightPromise) {
    inflightPromise = fetchFreshPublicSiteData()
      .then((payload) => {
        cachedPayload = payload;
        cacheExpiresAt = Date.now() + CACHE_TTL_MS;
        return payload;
      })
      .finally(() => {
        inflightPromise = null;
      });
  }
  return inflightPromise;
}

async function fetchFreshPublicSiteData() {
  const [settings, initiatives, events] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { key: 'default' } }),
    prisma.initiative.findMany({
      where: { isPublished: true },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    }),
    prisma.event.findMany({
      where: { isPublished: true },
      orderBy: [{ displayOrder: 'asc' }, { date: 'asc' }],
    }),
  ]);

  const [departments, teamMembers, startups] = await Promise.all([
    prisma.department.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    }),
    prisma.teamMember.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    }),
    prisma.startup.findMany({
      where: { isPublished: true },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    }),
  ]);

  const [sponsorGroups, galleryItems, recruitmentRoles] = await Promise.all([
    prisma.sponsorPartnerGroup.findMany({
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      include: {
        items: {
          where: { isPublished: true },
          orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
        },
      },
    }),
    prisma.galleryItem.findMany({
      where: { isPublished: true },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    }),
    prisma.recruitmentRole.findMany({
      where: { isOpen: true },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      include: { departmentRef: { select: { name: true } } },
    }),
  ]);

  const facultyMember = teamMembers.find((m) => m.group === 'faculty');
  const coreMembers = teamMembers.filter((m) => m.group === 'core').map(mapTeamMember);

  const mappedDepartments = departments
    .map((dept) => {
      const head = teamMembers.find(
        (m) => m.group === 'department_head' && m.departmentId === dept.id
      );
      const members = teamMembers
        .filter((m) => m.group === 'department_member' && m.departmentId === dept.id)
        .map(mapTeamMember);
      if (!head && members.length === 0) return null;
      return {
        id: dept.slug,
        name: dept.name,
        head: head ? mapTeamMember(head) : members[0],
        members: head ? members : members.slice(1),
      };
    })
    .filter(Boolean);

  const sponsorTiers = sponsorGroups
    .filter((g) => g.kind === 'sponsor' && g.items.length > 0)
    .map((g) => ({
      tier: g.name,
      size: g.size,
      items: g.items.map((i) => ({
        name: i.name,
        logo: i.logo || null,
        url: i.url || '',
        placeholder: i.placeholder,
      })),
    }));

  const partnerGroups = sponsorGroups
    .filter((g) => g.kind === 'partner' && g.items.length > 0)
    .map((g) => ({
      type: g.name,
      icon: g.icon || 'Landmark',
      items: g.items.map((i) => ({
        name: i.name,
        logo: i.logo || null,
        url: i.url || '',
        placeholder: i.placeholder,
      })),
    }));

  const payload = {
    initiatives: initiatives.map((i) => ({
      id: i.slug,
      name: i.name,
      icon: i.icon,
      featured: i.featured,
      summary: i.summary,
      description: i.description,
      purpose: i.purpose,
      audience: i.audience,
      highlights: i.highlights,
      image: i.image || null,
      placeholder: i.placeholder,
    })),
    events: events.map((e) => ({
      id: e.slug,
      status: e.status,
      title: e.title,
      category: e.category,
      date: e.date,
      time: e.time,
      venue: e.venue,
      speakers: Array.isArray(e.speakers) ? e.speakers : [],
      description: e.description,
      details: e.details,
      poster: e.poster || null,
      registerUrl: e.registerUrl || '',
      placeholder: e.placeholder,
    })),
    team: {
      faculty: facultyMember ? mapTeamMember(facultyMember) : null,
      core: coreMembers,
      departments: mappedDepartments,
    },
    startups: startups.map((s) => ({
      id: s.slug,
      name: s.name,
      logo: s.logo || null,
      domain: s.domain,
      status: s.status,
      founders: s.founders,
      description: s.description,
      achievement: s.achievement || '',
      website: s.website || '',
      socials: s.socials && typeof s.socials === 'object' ? s.socials : {},
      placeholder: s.placeholder,
    })),
    sponsorTiers,
    partnerGroups,
    galleryItems: galleryItems.map((g) => ({
      id: g.slug,
      type: g.type,
      category: g.category,
      src: g.src || null,
      videoSrc: g.videoSrc || null,
      embedUrl: g.embedUrl || null,
      ratio: g.ratio,
      caption: g.caption,
      event: g.event,
      placeholder: g.placeholder,
    })),
    recruitmentRoles: recruitmentRoles.map((r) => ({
      id: r.slug,
      department: r.departmentRef?.name || r.departmentName,
      icon: r.icon,
      title: r.title,
      description: r.description,
      skills: r.skills,
      placeholder: r.placeholder,
    })),
  };

  if (settings) {
    payload.siteConfig = { showPlaceholderTags: settings.showPlaceholderTags };
    payload.brand = {
      shortName: settings.brandShortName,
      fullName: settings.brandFullName,
      collegeName: settings.brandCollegeName,
      tagline: settings.brandTagline,
      logo: settings.brandLogo || null,
      partnerLogo: settings.partnerLogo || null,
    };
    payload.socials = Array.isArray(settings.socials) ? settings.socials : [];
    payload.hero = {
      headline: settings.heroHeadline,
      introduction: settings.heroIntroduction,
      primaryCta: { label: settings.heroPrimaryLabel, target: settings.heroPrimaryTarget },
      secondaryCta: { label: settings.heroSecondaryLabel, target: settings.heroSecondaryTarget },
    };
    payload.stats = Array.isArray(settings.stats) ? settings.stats : [];
    payload.intro = {
      title: settings.introTitle,
      text: settings.introText,
      points: Array.isArray(settings.introPoints) ? settings.introPoints : [],
    };
    payload.about = {
      foundedYear: settings.aboutFoundedYear,
      story: settings.aboutStory,
      vision: settings.aboutVision,
      mission: settings.aboutMission,
      objectives: Array.isArray(settings.aboutObjectives) ? settings.aboutObjectives : [],
      college: {
        name: settings.collegeName,
        description: settings.collegeDescription,
        points: settings.collegePoints,
        websiteUrl: settings.collegeWebsiteUrl || '',
      },
    };
    payload.recruitment = {
      isOpen: settings.recruitmentIsOpen,
      intro: settings.recruitmentIntro,
      deadline: settings.recruitmentDeadline,
      applicationFormUrl: settings.applicationFormUrl || '',
      eligibility: settings.recruitmentEligibility,
      skills: settings.recruitmentSkills,
      process: Array.isArray(settings.recruitmentProcess) ? settings.recruitmentProcess : [],
      roles: payload.recruitmentRoles,
    };
    payload.contact = {
      email: settings.contactEmail,
      phone: settings.contactPhone || '',
      address: settings.contactAddress,
      mapEmbedUrl: settings.mapEmbedUrl || '',
      mapLink: settings.mapLink || '',
      enquiryTypes: settings.enquiryTypes,
    };
  }

  return payload;
}
