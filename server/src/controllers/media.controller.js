import { ALLOWED_MEDIA_FOLDERS, resolveUploadFolder } from '../config/media.js';
import { recordAudit } from '../services/auditService.js';
import { safeDeleteMedia, uploadBufferToCloudinary } from '../services/cloudinaryService.js';

export async function uploadMedia(req, res, next) {
  try {
    const rawFolder = req.body?.folder ?? req.query?.folder;
    const resolved = resolveUploadFolder(rawFolder);
    if (!resolved.valid) {
      return res.status(400).json({
        ok: false,
        error: `Invalid upload folder. Permitted folders: ${Array.from(ALLOWED_MEDIA_FOLDERS).join(', ')}.`,
      });
    }
    const folder = resolved.folder;

    const uploaded = await uploadBufferToCloudinary(req.file.buffer, {
      folder,
      resourceType: req.mediaResourceType,
    });

    await recordAudit(req, {
      action: 'MEDIA_UPLOADED',
      resource: 'media',
      resourceId: uploaded.publicId,
      summary: `Uploaded ${uploaded.resourceType} to ecell/${folder}`,
    });

    return res.status(201).json({
      ok: true,
      media: uploaded,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteMedia(req, res, next) {
  try {
    const { publicId, resourceType } = req.body;
    const outcome = await safeDeleteMedia(publicId, { resourceType });

    if (outcome.reason === 'still_referenced') {
      return res.status(409).json({
        ok: false,
        error: `Cannot delete media: still referenced by ${outcome.refs} record(s).`,
      });
    }

    if (outcome.reason === 'cloudinary_unconfigured') {
      return res.status(503).json({
        ok: false,
        error: 'Cloudinary is not configured yet.',
      });
    }

    await recordAudit(req, {
      action: 'MEDIA_DELETED',
      resource: 'media',
      resourceId: publicId,
      summary: `Deleted ${resourceType} asset (${publicId})`,
    });

    return res.json({ ok: true, ...outcome });
  } catch (err) {
    return next(err);
  }
}
