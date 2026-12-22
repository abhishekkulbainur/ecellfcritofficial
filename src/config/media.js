/**
 * Central media upload configuration for the Admin Dashboard.
 * Kept strictly aligned with server/src/config/media.js.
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

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;  // 8 MB
export const MAX_VIDEO_BYTES = 40 * 1024 * 1024; // 40 MB

export const MEDIA_ACCEPT = Object.freeze({
  image: IMAGE_MIME_TYPES.join(','),
  video: VIDEO_MIME_TYPES.join(','),
});

export const MEDIA_HINTS = Object.freeze({
  image: 'JPEG, PNG, WebP, GIF, or AVIF (max 8 MB).',
  video: 'MP4 or WebM (max 40 MB).',
});

export function validateMediaUploadInput(file, { resourceType = 'image', folder = DEFAULT_MEDIA_FOLDER } = {}) {
  const normalizedFolder = String(folder || DEFAULT_MEDIA_FOLDER).trim().toLowerCase();
  if (!ALLOWED_MEDIA_FOLDERS.has(normalizedFolder)) {
    return `Invalid upload folder "${folder}".`;
  }

  if (!file) {
    return 'Please select a file to upload.';
  }

  if (file.size === 0) {
    return 'Selected file is empty.';
  }

  if (resourceType === 'video') {
    if (!VIDEO_MIME_TYPES.includes(file.type)) {
      return 'Unsupported video format. Allowed: MP4 or WebM.';
    }
    if (file.size > MAX_VIDEO_BYTES) {
      return 'Video file size must be 40 MB or less.';
    }
    return '';
  }

  if (!IMAGE_MIME_TYPES.includes(file.type)) {
    return 'Unsupported image format. Allowed: JPEG, PNG, WebP, GIF, or AVIF.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Image file size must be 8 MB or less.';
  }
  return '';
}
