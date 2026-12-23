import { useRef, useState } from 'react';
import { Film, Image as ImageIcon, Trash2, UploadCloud } from 'lucide-react';
import { mediaApi } from '../../api/adminApi';
import {
  DEFAULT_MEDIA_FOLDER,
  MEDIA_ACCEPT,
  MEDIA_HINTS,
  validateMediaUploadInput,
} from '../../config/media';

/**
 * Reusable Cloudinary uploader with progress bar, preview, and safe deletion.
 */
export default function MediaUploader({
  label = 'Media',
  folder = DEFAULT_MEDIA_FOLDER,
  accept,
  resourceType = 'image',
  url,
  publicId,
  onChange,
  hint,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const resolvedAccept = accept || MEDIA_ACCEPT[resourceType] || MEDIA_ACCEPT.image;
  const resolvedHint = hint !== undefined ? hint : (MEDIA_HINTS[resourceType] || MEDIA_HINTS.image);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateMediaUploadInput(file, { resourceType, folder });
    if (validationError) {
      setError(validationError);
      setUploadSuccess(false);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    setError('');
    setUploadSuccess(false);
    setUploading(true);
    setProgress(0);

    try {
      const uploaded = await mediaApi.upload(file, folder, setProgress);
      onChange({ url: uploaded.url, publicId: uploaded.publicId });
      setUploadSuccess(true);
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = async () => {
    setError('');
    setUploadSuccess(false);
    if (!publicId) {
      onChange({ url: null, publicId: null });
      return;
    }
    setRemoving(true);
    try {
      await mediaApi.remove(publicId, resourceType);
      onChange({ url: null, publicId: null });
    } catch (err) {
      // If another record still references the shared asset, unlink from this form cleanly
      if (err.status === 409) {
        onChange({ url: null, publicId: null });
      } else {
        setError(err.message || 'Could not remove media.');
      }
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="adm-media">
      <div className="adm-media__header">
        <span className="adm-label">{label}</span>
        {resolvedHint && <span className="adm-hint">{resolvedHint}</span>}
      </div>

      <div className="adm-media__box">
        {url ? (
          <div className="adm-media__preview">
            {resourceType === 'video' ? (
              <video src={url} controls className="adm-media__visual" />
            ) : (
              <img src={url} alt="Uploaded preview" className="adm-media__visual" />
            )}
            <div className="adm-media__meta">
              <span>{publicId ? 'Ready to save with this entry' : 'External or built-in image'}</span>
            </div>
          </div>
        ) : (
          <div className="adm-media__empty">
            {resourceType === 'video' ? <Film size={24} /> : <ImageIcon size={24} />}
            <span>No {resourceType} selected yet. Click the button below to upload one from your device.</span>
          </div>
        )}

        <div className="adm-media__actions">
          <input
            ref={inputRef}
            type="file"
            accept={resolvedAccept}
            onChange={handleFile}
            disabled={uploading || removing}
            hidden
          />
          <button
            type="button"
            className="adm-btn adm-btn-outline adm-btn-sm"
            onClick={() => inputRef.current?.click()}
            disabled={uploading || removing}
          >
            <UploadCloud size={16} aria-hidden="true" />
            {uploading ? `Uploading ${progress}%...` : url ? `Replace ${resourceType}` : `Choose & Upload ${resourceType}`}
          </button>

          {url && (
            <button
              type="button"
              className="adm-btn adm-btn--danger-ghost adm-btn-sm"
              onClick={handleRemove}
              disabled={uploading || removing}
            >
              <Trash2 size={15} aria-hidden="true" />
              {removing ? 'Removing...' : `Remove ${resourceType}`}
            </button>
          )}
        </div>

        {uploading && (
          <div className="adm-progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <div className="adm-progress__bar" style={{ width: `${progress}%` }} />
          </div>
        )}

        {uploadSuccess && !error && (
          <p className="adm-hint" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            Upload complete. Click Save as Draft or Publish to Website below to apply this change.
          </p>
        )}

        {error && <p className="adm-error" role="alert">{error}</p>}
      </div>
    </div>
  );
}
