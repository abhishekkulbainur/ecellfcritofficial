/**
 * Central source of truth for permitted Cloudinary folders, MIME types,
 * and upload size constraints across the backend.
 * Keep in sync with src/config/media.js (verified by integration tests).
 */

export const MEDIA_FOLDERS = Object.freeze({
  EVENTS: 'events',
  INITIATIVES: 'initiatives',
  TEAM: 'team',
  STARTUPS: 'startups',
  SPONSORS: 'sponsors',
  GALLERY: 'gallery',
  BRAND: 'brand',
  GENERAL: 'general',
});

export const DEFAULT_MEDIA_FOLDER = MEDIA_FOLDERS.GENERAL;

export const ALLOWED_MEDIA_FOLDERS = new Set(Object.values(MEDIA_FOLDERS));

export const IMAGE_MIME_TYPES = Object.freeze([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

export const VIDEO_MIME_TYPES = Object.freeze([
  'video/mp4',
  'video/webm',
]);

export const IMAGE_MIME_SET = new Set(IMAGE_MIME_TYPES);
export const VIDEO_MIME_SET = new Set(VIDEO_MIME_TYPES);

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;  // 8 MB
export const MAX_VIDEO_BYTES = 40 * 1024 * 1024; // 40 MB

/**
 * Validates and normalizes a requested Cloudinary subfolder.
 * Missing or blank folders fall back cleanly to DEFAULT_MEDIA_FOLDER ('general').
 * Any non-empty folder outside ALLOWED_MEDIA_FOLDERS is strictly rejected.
 */
export function resolveUploadFolder(rawFolder) {
  if (rawFolder === undefined || rawFolder === null) {
    return { valid: true, folder: DEFAULT_MEDIA_FOLDER };
  }
  const normalized = String(rawFolder).trim().toLowerCase();
  if (!normalized) {
    return { valid: true, folder: DEFAULT_MEDIA_FOLDER };
  }
  if (!ALLOWED_MEDIA_FOLDERS.has(normalized)) {
    return { valid: false, folder: normalized };
  }
  return { valid: true, folder: normalized };
}
