-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('super_admin', 'admin', 'editor');

-- CreateEnum
CREATE TYPE "EventStatus" AS ENUM ('upcoming', 'past');

-- CreateEnum
CREATE TYPE "RegistrationMode" AS ENUM ('external', 'internal', 'closed');

-- CreateEnum
CREATE TYPE "RegistrationStatus" AS ENUM ('registered', 'waitlisted', 'attended', 'cancelled');

-- CreateEnum
CREATE TYPE "TeamGroup" AS ENUM ('faculty', 'core', 'department_head', 'department_member');

-- CreateEnum
CREATE TYPE "PartnerKind" AS ENUM ('sponsor', 'partner');

-- CreateEnum
CREATE TYPE "SponsorSize" AS ENUM ('lg', 'md', 'sm');

-- CreateEnum
CREATE TYPE "GalleryType" AS ENUM ('image', 'video');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('new', 'shortlisted', 'interviewed', 'accepted', 'rejected');

-- CreateEnum
CREATE TYPE "EnquiryStatus" AS ENUM ('new', 'in_progress', 'resolved', 'archived');

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(160) NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "AdminRole" NOT NULL DEFAULT 'editor',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "tokenVersion" INTEGER NOT NULL DEFAULT 0,
    "lastLoginAt" TIMESTAMP(3),
    "createdById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" UUID NOT NULL,
    "actorId" UUID,
    "actorEmail" VARCHAR(160) NOT NULL DEFAULT '',
    "action" VARCHAR(80) NOT NULL,
    "resource" VARCHAR(80) NOT NULL,
    "resourceId" VARCHAR(120) NOT NULL DEFAULT '',
    "summary" VARCHAR(300) NOT NULL DEFAULT '',
    "ip" VARCHAR(64) NOT NULL DEFAULT '',
    "userAgent" VARCHAR(300) NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteSettings" (
    "id" UUID NOT NULL,
    "key" VARCHAR(32) NOT NULL DEFAULT 'default',
    "showPlaceholderTags" BOOLEAN NOT NULL DEFAULT true,
    "brandShortName" VARCHAR(80) NOT NULL,
    "brandFullName" VARCHAR(140) NOT NULL,
    "brandCollegeName" VARCHAR(180) NOT NULL,
    "brandTagline" VARCHAR(240) NOT NULL DEFAULT '',
    "brandLogo" TEXT,
    "brandLogoPubId" TEXT,
    "heroHeadline" TEXT NOT NULL,
    "heroIntroduction" TEXT NOT NULL,
    "heroPrimaryLabel" VARCHAR(80) NOT NULL,
    "heroPrimaryTarget" VARCHAR(80) NOT NULL,
    "heroSecondaryLabel" VARCHAR(80) NOT NULL,
    "heroSecondaryTarget" VARCHAR(80) NOT NULL,
    "introTitle" TEXT NOT NULL,
    "introText" TEXT NOT NULL,
    "introPoints" JSONB NOT NULL DEFAULT '[]',
    "stats" JSONB NOT NULL DEFAULT '[]',
    "socials" JSONB NOT NULL DEFAULT '[]',
    "aboutFoundedYear" VARCHAR(32) NOT NULL,
    "aboutStory" TEXT[],
    "aboutVision" TEXT NOT NULL,
    "aboutMission" TEXT NOT NULL,
    "aboutObjectives" JSONB NOT NULL DEFAULT '[]',
    "collegeName" VARCHAR(180) NOT NULL,
    "collegeDescription" TEXT NOT NULL,
    "collegePoints" TEXT[],
    "collegeWebsiteUrl" TEXT NOT NULL DEFAULT '',
    "recruitmentIsOpen" BOOLEAN NOT NULL DEFAULT true,
    "recruitmentIntro" TEXT NOT NULL,
    "recruitmentDeadline" TEXT NOT NULL DEFAULT '',
    "applicationFormUrl" TEXT NOT NULL DEFAULT '',
    "useInternalForm" BOOLEAN NOT NULL DEFAULT false,
    "recruitmentEligibility" TEXT[],
    "recruitmentSkills" TEXT[],
    "recruitmentProcess" JSONB NOT NULL DEFAULT '[]',
    "contactEmail" VARCHAR(160) NOT NULL,
    "contactPhone" VARCHAR(40) NOT NULL DEFAULT '',
    "contactAddress" TEXT[],
    "mapEmbedUrl" TEXT NOT NULL DEFAULT '',
    "mapLink" TEXT NOT NULL DEFAULT '',
    "enquiryTypes" TEXT[],
    "updatedById" UUID,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Event" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "status" "EventStatus" NOT NULL DEFAULT 'upcoming',
    "title" VARCHAR(160) NOT NULL,
    "category" VARCHAR(80) NOT NULL,
    "date" VARCHAR(10) NOT NULL,
    "time" VARCHAR(80) NOT NULL,
    "venue" VARCHAR(200) NOT NULL,
    "speakers" JSONB NOT NULL DEFAULT '[]',
    "description" TEXT NOT NULL,
    "details" TEXT[],
    "poster" TEXT,
    "posterPublicId" TEXT,
    "registerUrl" TEXT NOT NULL DEFAULT '',
    "registrationMode" "RegistrationMode" NOT NULL DEFAULT 'external',
    "capacity" INTEGER,
    "registrationDeadline" TIMESTAMP(3),
    "placeholder" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventRegistration" (
    "id" UUID NOT NULL,
    "eventId" UUID NOT NULL,
    "attendeeName" VARCHAR(120) NOT NULL,
    "email" VARCHAR(160) NOT NULL,
    "phone" VARCHAR(30) NOT NULL DEFAULT '',
    "college" VARCHAR(160) NOT NULL DEFAULT '',
    "branch" VARCHAR(100) NOT NULL DEFAULT '',
    "year" VARCHAR(40) NOT NULL DEFAULT '',
    "teamName" VARCHAR(100) NOT NULL DEFAULT '',
    "notes" TEXT NOT NULL DEFAULT '',
    "status" "RegistrationStatus" NOT NULL DEFAULT 'registered',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EventRegistration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Initiative" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "icon" VARCHAR(60) NOT NULL DEFAULT 'Lightbulb',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "summary" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "audience" TEXT NOT NULL,
    "highlights" TEXT[],
    "image" TEXT,
    "imagePublicId" TEXT,
    "placeholder" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Initiative_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Department" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Department_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TeamMember" (
    "id" UUID NOT NULL,
    "group" "TeamGroup" NOT NULL,
    "departmentId" UUID,
    "name" VARCHAR(120) NOT NULL,
    "designation" VARCHAR(120) NOT NULL,
    "departmentLabel" VARCHAR(120) NOT NULL DEFAULT '',
    "bio" TEXT NOT NULL DEFAULT '',
    "photo" TEXT,
    "photoPublicId" TEXT,
    "linkedin" TEXT NOT NULL DEFAULT '',
    "email" VARCHAR(160) NOT NULL DEFAULT '',
    "phone" VARCHAR(40) NOT NULL DEFAULT '',
    "placeholder" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TeamMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Startup" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "name" VARCHAR(140) NOT NULL,
    "logo" TEXT,
    "logoPublicId" TEXT,
    "domain" VARCHAR(80) NOT NULL,
    "status" VARCHAR(80) NOT NULL,
    "founders" TEXT[],
    "description" TEXT NOT NULL,
    "achievement" TEXT NOT NULL DEFAULT '',
    "website" TEXT NOT NULL DEFAULT '',
    "socials" JSONB NOT NULL DEFAULT '{}',
    "placeholder" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Startup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SponsorPartnerGroup" (
    "id" UUID NOT NULL,
    "kind" "PartnerKind" NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "size" "SponsorSize" NOT NULL DEFAULT 'md',
    "icon" VARCHAR(60) NOT NULL DEFAULT '',
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SponsorPartnerGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SponsorPartner" (
    "id" UUID NOT NULL,
    "groupId" UUID NOT NULL,
    "name" VARCHAR(140) NOT NULL,
    "logo" TEXT,
    "logoPublicId" TEXT,
    "url" TEXT NOT NULL DEFAULT '',
    "placeholder" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SponsorPartner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GalleryItem" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "type" "GalleryType" NOT NULL DEFAULT 'image',
    "category" VARCHAR(80) NOT NULL,
    "src" TEXT,
    "srcPublicId" TEXT,
    "videoSrc" TEXT,
    "videoPublicId" TEXT,
    "embedUrl" TEXT,
    "ratio" VARCHAR(10) NOT NULL DEFAULT '4/3',
    "caption" VARCHAR(220) NOT NULL,
    "event" VARCHAR(160) NOT NULL DEFAULT '',
    "placeholder" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GalleryItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecruitmentRole" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "departmentId" UUID,
    "departmentName" VARCHAR(100) NOT NULL,
    "icon" VARCHAR(60) NOT NULL DEFAULT 'Briefcase',
    "title" VARCHAR(120) NOT NULL,
    "description" TEXT NOT NULL,
    "skills" TEXT[],
    "isOpen" BOOLEAN NOT NULL DEFAULT true,
    "placeholder" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RecruitmentRole_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecruitmentApplication" (
    "id" UUID NOT NULL,
    "roleId" UUID NOT NULL,
    "applicantName" VARCHAR(120) NOT NULL,
    "email" VARCHAR(160) NOT NULL,
    "phone" VARCHAR(30) NOT NULL,
    "branch" VARCHAR(100) NOT NULL,
    "year" VARCHAR(40) NOT NULL,
    "portfolioUrl" VARCHAR(300) NOT NULL DEFAULT '',
    "statement" TEXT NOT NULL,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'new',
    "notes" TEXT NOT NULL DEFAULT '',
    "reviewedById" UUID,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RecruitmentApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContactEnquiry" (
    "id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "email" VARCHAR(160) NOT NULL,
    "subject" VARCHAR(160) NOT NULL,
    "message" TEXT NOT NULL,
    "status" "EnquiryStatus" NOT NULL DEFAULT 'new',
    "adminNotes" TEXT NOT NULL DEFAULT '',
    "resolvedById" UUID,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContactEnquiry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");

-- CreateIndex
CREATE INDEX "AdminUser_role_isActive_idx" ON "AdminUser"("role", "isActive");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt" DESC);

-- CreateIndex
CREATE INDEX "AuditLog_resource_createdAt_idx" ON "AuditLog"("resource", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "AuditLog_actorId_createdAt_idx" ON "AuditLog"("actorId", "createdAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "SiteSettings_key_key" ON "SiteSettings"("key");

-- CreateIndex
CREATE UNIQUE INDEX "Event_slug_key" ON "Event"("slug");

-- CreateIndex
CREATE INDEX "Event_isPublished_status_displayOrder_date_idx" ON "Event"("isPublished", "status", "displayOrder", "date");

-- CreateIndex
CREATE INDEX "EventRegistration_eventId_status_createdAt_idx" ON "EventRegistration"("eventId", "status", "createdAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "EventRegistration_eventId_email_key" ON "EventRegistration"("eventId", "email");

-- CreateIndex
CREATE UNIQUE INDEX "Initiative_slug_key" ON "Initiative"("slug");

-- CreateIndex
CREATE INDEX "Initiative_isPublished_featured_displayOrder_idx" ON "Initiative"("isPublished", "featured", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "Department_slug_key" ON "Department"("slug");

-- CreateIndex
CREATE INDEX "Department_isActive_displayOrder_idx" ON "Department"("isActive", "displayOrder");

-- CreateIndex
CREATE INDEX "TeamMember_isActive_group_displayOrder_idx" ON "TeamMember"("isActive", "group", "displayOrder");

-- CreateIndex
CREATE INDEX "TeamMember_departmentId_displayOrder_idx" ON "TeamMember"("departmentId", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "Startup_slug_key" ON "Startup"("slug");

-- CreateIndex
CREATE INDEX "Startup_isPublished_domain_displayOrder_idx" ON "Startup"("isPublished", "domain", "displayOrder");

-- CreateIndex
CREATE INDEX "SponsorPartnerGroup_kind_displayOrder_idx" ON "SponsorPartnerGroup"("kind", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "SponsorPartnerGroup_kind_name_key" ON "SponsorPartnerGroup"("kind", "name");

-- CreateIndex
CREATE INDEX "SponsorPartner_groupId_isPublished_displayOrder_idx" ON "SponsorPartner"("groupId", "isPublished", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "GalleryItem_slug_key" ON "GalleryItem"("slug");

-- CreateIndex
CREATE INDEX "GalleryItem_isPublished_category_displayOrder_idx" ON "GalleryItem"("isPublished", "category", "displayOrder");

-- CreateIndex
CREATE UNIQUE INDEX "RecruitmentRole_slug_key" ON "RecruitmentRole"("slug");

-- CreateIndex
CREATE INDEX "RecruitmentRole_isOpen_displayOrder_idx" ON "RecruitmentRole"("isOpen", "displayOrder");

-- CreateIndex
CREATE INDEX "RecruitmentApplication_status_createdAt_idx" ON "RecruitmentApplication"("status", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "RecruitmentApplication_roleId_status_idx" ON "RecruitmentApplication"("roleId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "RecruitmentApplication_roleId_email_key" ON "RecruitmentApplication"("roleId", "email");

-- CreateIndex
CREATE INDEX "ContactEnquiry_status_createdAt_idx" ON "ContactEnquiry"("status", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "AdminUser" ADD CONSTRAINT "AdminUser_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteSettings" ADD CONSTRAINT "SiteSettings_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventRegistration" ADD CONSTRAINT "EventRegistration_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamMember" ADD CONSTRAINT "TeamMember_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SponsorPartner" ADD CONSTRAINT "SponsorPartner_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "SponsorPartnerGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecruitmentRole" ADD CONSTRAINT "RecruitmentRole_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecruitmentApplication" ADD CONSTRAINT "RecruitmentApplication_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "RecruitmentRole"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecruitmentApplication" ADD CONSTRAINT "RecruitmentApplication_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContactEnquiry" ADD CONSTRAINT "ContactEnquiry_resolvedById_fkey" FOREIGN KEY ("resolvedById") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

