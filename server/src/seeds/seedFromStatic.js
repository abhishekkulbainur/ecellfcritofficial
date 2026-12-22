import bcrypt from 'bcryptjs';
import { env, validateEnv } from '../config/env.js';
import { prisma, connectDB, disconnectDB } from '../config/prisma.js';
import {
  siteConfig,
  brand,
  socials,
  hero,
  stats,
  intro,
  about,
  initiatives,
  events,
  team,
  startups,
  sponsorTiers,
  partnerGroups,
  galleryItems,
  recruitment,
  contact,
} from '../../../src/data/ecellData.js';

const forceReset = process.argv.includes('--force');

async function seedAdmin() {
  const existingCount = await prisma.adminUser.count();
  if (existingCount > 0) {
    console.log('[seed] AdminUser already exists; skipping super_admin creation.');
    return;
  }

  const { name, email, password } = env.seedAdmin;
  if (!email || !password || password.length < 8) {
    console.warn(
      '[seed] Skipping super_admin creation: set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (min 8 chars) in server/.env.'
    );
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.adminUser.create({
    data: {
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: 'super_admin',
      isActive: true,
    },
  });
  console.log(`[seed] Created initial super_admin: ${email.toLowerCase()}`);
}

async function seedSettings() {
  const exists = await prisma.siteSettings.findUnique({ where: { key: 'default' } });
  if (exists && !forceReset) {
    console.log('[seed] SiteSettings already exists; skipping (use --force to overwrite).');
    return;
  }

  const data = {
    key: 'default',
    showPlaceholderTags: siteConfig.showPlaceholderTags,
    brandShortName: brand.shortName,
    brandFullName: brand.fullName,
    brandCollegeName: brand.collegeName,
    brandTagline: brand.tagline,
    brandLogo: brand.logo,
    brandLogoPubId: null,
    heroHeadline: hero.headline,
    heroIntroduction: hero.introduction,
    heroPrimaryLabel: hero.primaryCta.label,
    heroPrimaryTarget: hero.primaryCta.target,
    heroSecondaryLabel: hero.secondaryCta.label,
    heroSecondaryTarget: hero.secondaryCta.target,
    introTitle: intro.title,
    introText: intro.text,
    introPoints: intro.points,
    stats,
    socials,
    aboutFoundedYear: about.foundedYear,
    aboutStory: about.story,
    aboutVision: about.vision,
    aboutMission: about.mission,
    aboutObjectives: about.objectives,
    collegeName: about.college.name,
    collegeDescription: about.college.description,
    collegePoints: about.college.points,
    collegeWebsiteUrl: about.college.websiteUrl,
    recruitmentIsOpen: recruitment.isOpen,
    recruitmentIntro: recruitment.intro,
    recruitmentDeadline: recruitment.deadline,
    applicationFormUrl: recruitment.applicationFormUrl,
    useInternalForm: false,
    recruitmentEligibility: recruitment.eligibility,
    recruitmentSkills: recruitment.skills,
    recruitmentProcess: recruitment.process,
    contactEmail: contact.email,
    contactPhone: contact.phone,
    contactAddress: contact.address,
    mapEmbedUrl: contact.mapEmbedUrl,
    mapLink: contact.mapLink,
    enquiryTypes: contact.enquiryTypes,
  };

  await prisma.siteSettings.upsert({
    where: { key: 'default' },
    update: data,
    create: data,
  });
  console.log('[seed] Seeded SiteSettings.');
}

async function seedContent() {
  const existingEvents = await prisma.event.count();
  const existingInitiatives = await prisma.initiative.count();
  const existingDepts = await prisma.department.count();
  const existingStartups = await prisma.startup.count();
  const existingGroups = await prisma.sponsorPartnerGroup.count();
  const existingGallery = await prisma.galleryItem.count();
  const existingRoles = await prisma.recruitmentRole.count();

  if (
    !forceReset &&
    (existingEvents ||
      existingInitiatives ||
      existingDepts ||
      existingStartups ||
      existingGroups ||
      existingGallery ||
      existingRoles)
  ) {
    console.log('[seed] Content tables already populated; skipping (use --force to reset content).');
    return;
  }

  await prisma.$transaction(
    async (tx) => {
    if (forceReset) {
      // Only wipe content tables when no submissions block foreign keys;
      // EventRegistration & RecruitmentApplication use Restrict to protect user data.
      await tx.sponsorPartner.deleteMany();
      await tx.sponsorPartnerGroup.deleteMany();
      await tx.teamMember.deleteMany();
      await tx.recruitmentRole.deleteMany();
      await tx.department.deleteMany();
      await tx.event.deleteMany();
      await tx.initiative.deleteMany();
      await tx.startup.deleteMany();
      await tx.galleryItem.deleteMany();
    }

    await tx.initiative.createMany({
      data: initiatives.map((item, idx) => ({
        slug: item.id,
        name: item.name,
        icon: item.icon,
        featured: Boolean(item.featured),
        summary: item.summary,
        description: item.description,
        purpose: item.purpose,
        audience: item.audience,
        highlights: item.highlights,
        image: item.image,
        placeholder: Boolean(item.placeholder),
        displayOrder: idx,
        isPublished: true,
      })),
    });

    await tx.event.createMany({
      data: events.map((item, idx) => ({
        slug: item.id,
        status: item.status,
        title: item.title,
        category: item.category,
        date: item.date,
        time: item.time,
        venue: item.venue,
        speakers: item.speakers || [],
        description: item.description,
        details: item.details || [],
        poster: item.poster,
        registerUrl: item.registerUrl || '',
        registrationMode: 'external',
        placeholder: Boolean(item.placeholder),
        displayOrder: idx,
        isPublished: true,
      })),
    });

    // Departments + TeamMembers (preserving faculty, core, department heads & members)
    const deptBySlug = new Map();
    for (let dIdx = 0; dIdx < team.departments.length; dIdx += 1) {
      const dept = team.departments[dIdx];
      const created = await tx.department.create({
        data: {
          slug: dept.id,
          name: dept.name,
          displayOrder: dIdx,
          isActive: true,
        },
      });
      deptBySlug.set(dept.id, created);
      deptBySlug.set(dept.name.toLowerCase(), created);
    }

    const teamRows = [
      {
        group: 'faculty',
        name: team.faculty.name,
        designation: team.faculty.designation,
        departmentLabel: team.faculty.department || '',
        bio: team.faculty.bio || '',
        photo: team.faculty.photo,
        linkedin: team.faculty.linkedin || '',
        email: team.faculty.email || '',
        phone: team.faculty.phone || '',
        placeholder: Boolean(team.faculty.placeholder),
        displayOrder: 0,
      },
      ...team.core.map((p, idx) => ({
        group: 'core',
        name: p.name,
        designation: p.designation,
        bio: p.bio || '',
        photo: p.photo,
        linkedin: p.linkedin || '',
        email: p.email || '',
        phone: p.phone || '',
        placeholder: Boolean(p.placeholder),
        displayOrder: idx,
      })),
      ...team.departments.flatMap((dept) => {
        const deptId = deptBySlug.get(dept.id).id;
        return [
          {
            group: 'department_head',
            departmentId: deptId,
            name: dept.head.name,
            designation: dept.head.designation,
            bio: dept.head.bio || '',
            photo: dept.head.photo,
            linkedin: dept.head.linkedin || '',
            placeholder: Boolean(dept.head.placeholder),
            displayOrder: 0,
          },
          ...dept.members.map((m, mIdx) => ({
            group: 'department_member',
            departmentId: deptId,
            name: m.name,
            designation: m.designation,
            bio: m.bio || '',
            photo: m.photo,
            linkedin: m.linkedin || '',
            placeholder: Boolean(m.placeholder),
            displayOrder: mIdx + 1,
          })),
        ];
      }),
    ];
    await tx.teamMember.createMany({ data: teamRows });

    await tx.startup.createMany({
      data: startups.map((s, idx) => ({
        slug: s.id,
        name: s.name,
        logo: s.logo,
        domain: s.domain,
        status: s.status,
        founders: s.founders,
        description: s.description,
        achievement: s.achievement || '',
        website: s.website || '',
        socials: s.socials || {},
        placeholder: Boolean(s.placeholder),
        displayOrder: idx,
        isPublished: true,
      })),
    });

    // Sponsor tiers & partner groups (nested writes minimize WAN round-trips)
    for (let tIdx = 0; tIdx < sponsorTiers.length; tIdx += 1) {
      const tier = sponsorTiers[tIdx];
      await tx.sponsorPartnerGroup.create({
        data: {
          kind: 'sponsor',
          name: tier.tier,
          size: tier.size,
          displayOrder: tIdx,
          items: {
            create: tier.items.map((item, iIdx) => ({
              name: item.name,
              logo: item.logo,
              url: item.url || '',
              placeholder: Boolean(item.placeholder),
              displayOrder: iIdx,
              isPublished: true,
            })),
          },
        },
      });
    }

    for (let gIdx = 0; gIdx < partnerGroups.length; gIdx += 1) {
      const pg = partnerGroups[gIdx];
      await tx.sponsorPartnerGroup.create({
        data: {
          kind: 'partner',
          name: pg.type,
          size: 'sm',
          icon: pg.icon || '',
          displayOrder: gIdx,
          items: {
            create: pg.items.map((item, iIdx) => ({
              name: item.name,
              logo: item.logo,
              url: item.url || '',
              placeholder: Boolean(item.placeholder),
              displayOrder: iIdx,
              isPublished: true,
            })),
          },
        },
      });
    }

    await tx.galleryItem.createMany({
      data: galleryItems.map((g, idx) => ({
        slug: g.id,
        type: g.type,
        category: g.category,
        src: g.src,
        videoSrc: g.videoSrc || null,
        embedUrl: g.embedUrl || null,
        ratio: g.ratio || '4/3',
        caption: g.caption,
        event: g.event || '',
        placeholder: Boolean(g.placeholder),
        displayOrder: idx,
        isPublished: true,
      })),
    });

    await tx.recruitmentRole.createMany({
      data: recruitment.roles.map((r, idx) => {
        const matchedDept = deptBySlug.get(r.department.toLowerCase());
        return {
          slug: r.id,
          departmentId: matchedDept ? matchedDept.id : null,
          departmentName: r.department,
          icon: r.icon,
          title: r.title,
          description: r.description,
          skills: r.skills,
          isOpen: true,
          placeholder: Boolean(r.placeholder),
          displayOrder: idx,
        };
      }),
    });
    },
    { maxWait: 15000, timeout: 60000 }
  );

  console.log('[seed] Seeded all content tables via Prisma transaction.');
}

async function run() {
  validateEnv({ requireDatabase: true });
  await connectDB();
  await seedAdmin();
  await seedSettings();
  await seedContent();
  console.log('[seed] Completed successfully.');
}

run()
  .catch((err) => {
    console.error('[seed] Failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
  });
