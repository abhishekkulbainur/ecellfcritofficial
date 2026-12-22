import multer from 'multer';
import {
  IMAGE_MIME_SET,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  VIDEO_MIME_SET,
} from '../config/media.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_VIDEO_BYTES,
    files: 1,
  },
  fileFilter(_req, file, cb) {
    if (IMAGE_MIME_SET.has(file.mimetype) || VIDEO_MIME_SET.has(file.mimetype)) {
      return cb(null, true);
    }
    const err = new Error('Unsupported file type. Allowed: JPEG, PNG, WebP, GIF, AVIF, MP4, WebM.');
    err.status = 400;
    return cb(err);
  },
});

export function handleSingleMediaUpload(req, res, next) {
  upload.single('file')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ ok: false, error: 'File exceeds maximum upload limit (40 MB).' });
      }
      return res.status(err.status || 400).json({ ok: false, error: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ ok: false, error: 'No media file uploaded (use form field "file").' });
    }

    if (!req.file.size || req.file.size <= 0) {
      return res.status(400).json({ ok: false, error: 'Uploaded media file is empty.' });
    }

    const isImage = IMAGE_MIME_SET.has(req.file.mimetype);
    if (isImage && req.file.size > MAX_IMAGE_BYTES) {
      return res.status(400).json({ ok: false, error: 'Image file size must be 8 MB or less.' });
    }

    req.mediaResourceType = isImage ? 'image' : 'video';
    return next();
  });
}
