import { cloudinary, isCloudinaryReady } from '../config/cloudinary.js';
import { ALLOWED_MEDIA_FOLDERS, resolveUploadFolder } from '../config/media.js';
import { countMediaReferences } from '../utils/mediaReferences.js';

export { ALLOWED_MEDIA_FOLDERS };

export function uploadBufferToCloudinary(buffer, { folder, resourceType = 'image' } = {}) {
  if (!isCloudinaryReady()) {
    const err = new Error(
      'Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.'
    );
    err.status = 503;
    return Promise.reject(err);
  }

  const resolved = resolveUploadFolder(folder);
  if (!resolved.valid) {
    const err = new Error('Invalid upload folder');
    err.status = 400;
    return Promise.reject(err);
  }
  const safeFolder = resolved.folder;

  return new Promise((resolve, reject) => {
    const options = {
      folder: `ecell/${safeFolder}`,
      resource_type: resourceType,
      use_filename: false,
      unique_filename: true,
      overwrite: false,
    };

    if (resourceType === 'image') {
      options.transformation = [{ quality: 'auto', fetch_format: 'auto' }];
    }

    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) {
        const err = new Error(error.message || 'Cloudinary upload failed.');
        err.status = Number.isInteger(error.http_code) && error.http_code >= 400 ? error.http_code : 502;
        return reject(err);
      }
      return resolve({
        url: result.secure_url,
        publicId: result.public_id,
        resourceType: result.resource_type,
        folder: safeFolder,
        width: result.width || null,
        height: result.height || null,
        bytes: result.bytes || null,
        format: result.format || null,
      });
    });

    stream.end(buffer);
  });
}

/**
 * Safely deletes a Cloudinary asset only when it is no longer referenced by any
 * record across the PostgreSQL database.
 */
export async function safeDeleteMedia(publicId, { resourceType = 'image', excludeId = null } = {}) {
  if (!publicId || !isCloudinaryReady()) {
    return { deleted: false, reason: publicId ? 'cloudinary_unconfigured' : 'no_public_id' };
  }

  const refs = await countMediaReferences(publicId, excludeId);
  if (refs > 0) {
    return { deleted: false, reason: 'still_referenced', refs };
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      invalidate: true,
    });
    return { deleted: result?.result === 'ok', result: result?.result || 'unknown' };
  } catch (err) {
    console.warn(`[media] Failed to delete Cloudinary asset ${publicId}:`, err.message);
    return { deleted: false, reason: 'cloudinary_error', error: err.message };
  }
}
