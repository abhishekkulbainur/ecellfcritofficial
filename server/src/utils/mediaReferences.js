import { prisma } from '../config/prisma.js';

/**
 * Counts active references to a Cloudinary publicId across all PostgreSQL tables
 * before allowing asset deletion (prevents broken images/videos if reused).
 */
export async function countMediaReferences(publicId, excludeId = null) {
  if (!publicId) return 0;

  const notId = excludeId ? { id: { not: excludeId } } : {};

  const counts = await Promise.all([
    prisma.siteSettings.count({
      where: {
        OR: [{ brandLogoPubId: publicId }, { partnerLogoPubId: publicId }],
        ...notId,
      },
    }),
    prisma.event.count({ where: { posterPublicId: publicId, ...notId } }),
    prisma.initiative.count({ where: { imagePublicId: publicId, ...notId } }),
    prisma.teamMember.count({ where: { photoPublicId: publicId, ...notId } }),
    prisma.startup.count({ where: { logoPublicId: publicId, ...notId } }),
    prisma.sponsorPartner.count({ where: { logoPublicId: publicId, ...notId } }),
    prisma.galleryItem.count({
      where: {
        OR: [{ srcPublicId: publicId }, { videoPublicId: publicId }],
        ...notId,
      },
    }),
  ]);

  return counts.reduce((sum, n) => sum + n, 0);
}
