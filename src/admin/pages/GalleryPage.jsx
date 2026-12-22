import { useCallback, useEffect, useState } from 'react';
import { Edit2, Eye, EyeOff, Film, Images, Plus, Trash2 } from 'lucide-react';
import { galleryApi } from '../../api/adminApi';
import { MEDIA_FOLDERS } from '../../config/media';
import ConfirmDialog from '../components/ConfirmDialog';
import FormModal from '../components/FormModal';
import MediaUploader from '../components/MediaUploader';

const EMPTY_FORM = {
  type: 'image',
  category: '',
  src: null,
  srcPublicId: null,
  videoSrc: null,
  videoPublicId: null,
  embedUrl: '',
  ratio: '4/3',
  caption: '',
  event: '',
  placeholder: false,
  displayOrder: 0,
  isPublished: true,
};

export default function GalleryPage() {
  const [items, setItems] = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await galleryApi.list();
      setItems(res.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load gallery items.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, displayOrder: items.length });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      type: item.type || 'image',
      category: item.category || '',
      src: item.src || null,
      srcPublicId: item.srcPublicId || null,
      videoSrc: item.videoSrc || null,
      videoPublicId: item.videoPublicId || null,
      embedUrl: item.embedUrl || '',
      ratio: item.ratio || '4/3',
      caption: item.caption || '',
      event: item.event || '',
      placeholder: Boolean(item.placeholder),
      displayOrder: item.displayOrder ?? 0,
      isPublished: Boolean(item.isPublished),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    const payload = {
      type: form.type,
      category: form.category.trim(),
      src: form.src || null,
      srcPublicId: form.src ? form.srcPublicId || null : null,
      videoSrc: form.type === 'video' ? form.videoSrc || null : null,
      videoPublicId: form.type === 'video' && form.videoSrc ? form.videoPublicId || null : null,
      embedUrl: form.type === 'video' && form.embedUrl.trim() ? form.embedUrl.trim() : null,
      ratio: form.ratio,
      caption: form.caption.trim(),
      event: form.event.trim(),
      placeholder: Boolean(form.placeholder),
      displayOrder: Number(form.displayOrder) || 0,
      isPublished: Boolean(form.isPublished),
    };

    try {
      if (editingId) {
        await galleryApi.update(editingId, payload);
        setNotice('Gallery item updated successfully.');
      } else {
        await galleryApi.create(payload);
        setNotice('Gallery item created successfully.');
      }
      setModalOpen(false);
      await loadItems();
    } catch (err) {
      setFormError(err.message || 'Could not save gallery item.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item) => {
    setError('');
    try {
      await galleryApi.update(item.id, { isPublished: !item.isPublished });
      setNotice(`Item "${item.caption}" ${!item.isPublished ? 'published' : 'hidden'}.`);
      await loadItems();
    } catch (err) {
      setError(err.message || 'Failed to update visibility.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await galleryApi.remove(deleteTarget.id);
      setNotice(`Deleted "${deleteTarget.caption}".`);
      setDeleteTarget(null);
      await loadItems();
    } catch (err) {
      setError(err.message || 'Failed to delete gallery item.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const visibleItems = items.filter((it) => (typeFilter === 'all' ? true : it.type === typeFilter));

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <h2 className="adm-page-title">Gallery</h2>
          <p className="adm-page-desc">
            Upload photos and event videos to Cloudinary and organize them into website categories.
          </p>
        </div>
        <button type="button" className="adm-btn adm-btn-primary" onClick={openCreate}>
          <Plus size={16} aria-hidden="true" />
          Add Media Item
        </button>
      </div>

      {error && (
        <div className="adm-alert adm-alert-error" role="alert">
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="adm-alert adm-alert-success" role="status">
          <span>{notice}</span>
        </div>
      )}

      <div className="adm-toolbar">
        <div className="adm-tabs" role="tablist">
          {['all', 'image', 'video'].map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={typeFilter === t}
              className={`adm-tab ${typeFilter === t ? 'active' : ''}`}
              onClick={() => setTypeFilter(t)}
            >
              {t === 'all'
                ? `All (${items.length})`
                : `${t === 'image' ? 'Photos' : 'Videos'} (${items.filter((i) => i.type === t).length})`}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="adm-card">Loading gallery...</div>
      ) : visibleItems.length === 0 ? (
        <div className="adm-card adm-empty">
          <Images size={28} style={{ marginBottom: '0.5rem', opacity: 0.6 }} />
          <div>No gallery items found.</div>
        </div>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Media & Caption</th>
                <th>Category</th>
                <th>Type & Ratio</th>
                <th>Visibility</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.map((it) => (
                <tr key={it.id}>
                  <td>
                    <div className="adm-cell-main">
                      {it.src ? (
                        <img src={it.src} alt="" className="adm-thumb" />
                      ) : (
                        <div className="adm-thumb" style={{ display: 'grid', placeItems: 'center', color: 'var(--muted)' }}>
                          {it.type === 'video' ? <Film size={18} /> : <Images size={18} />}
                        </div>
                      )}
                      <div>
                        <div style={{ fontWeight: 600 }}>{it.caption}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                          {it.event || 'General'} · Order #{it.displayOrder}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{it.category}</td>
                  <td>
                    <span className={`adm-badge ${it.type === 'video' ? 'adm-badge-gold' : 'adm-badge-blue'}`}>
                      {it.type} · {it.ratio}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`adm-badge ${it.isPublished ? 'adm-badge-green' : 'adm-badge-muted'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                      onClick={() => togglePublish(it)}
                    >
                      {it.isPublished ? <Eye size={13} /> : <EyeOff size={13} />}
                      {it.isPublished ? 'Published' : 'Hidden'}
                    </button>
                  </td>
                  <td>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-btn adm-btn-outline adm-btn-sm"
                        onClick={() => openEdit(it)}
                      >
                        <Edit2 size={14} aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn--danger-ghost adm-btn-sm"
                        onClick={() => setDeleteTarget(it)}
                        aria-label={`Delete ${it.caption}`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <FormModal
        open={modalOpen}
        title={editingId ? 'Edit Gallery Item' : 'Add Gallery Item'}
        onClose={() => !saving && setModalOpen(false)}
        onSubmit={handleSave}
        saving={saving}
        submitLabel={editingId ? 'Update Item' : 'Create Item'}
      >
        {formError && (
          <div className="adm-alert adm-alert-error" role="alert">
            <span>{formError}</span>
          </div>
        )}
        <div className="adm-form-grid">
          <div className="adm-field">
            <label className="adm-label" htmlFor="gal-type">
              Media Type *
            </label>
            <select
              id="gal-type"
              className="adm-select"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="image">Image</option>
              <option value="video">Video</option>
            </select>
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="gal-cat">
              Category *
            </label>
            <input
              id="gal-cat"
              className="adm-input"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="Events / Workshops / Startups / Aftermovies"
              required
              minLength={2}
            />
          </div>

          <div className="adm-field adm-field-full">
            <label className="adm-label" htmlFor="gal-caption">
              Caption *
            </label>
            <input
              id="gal-caption"
              className="adm-input"
              value={form.caption}
              onChange={(e) => setForm({ ...form, caption: e.target.value })}
              required
              minLength={2}
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="gal-event">
              Event Name
            </label>
            <input
              id="gal-event"
              className="adm-input"
              value={form.event}
              onChange={(e) => setForm({ ...form, event: e.target.value })}
              placeholder="E-Summit 2025"
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="gal-ratio">
              Aspect Ratio
            </label>
            <select
              id="gal-ratio"
              className="adm-select"
              value={form.ratio}
              onChange={(e) => setForm({ ...form, ratio: e.target.value })}
            >
              <option value="4/3">4/3 (Landscape)</option>
              <option value="16/9">16/9 (Widescreen)</option>
              <option value="3/4">3/4 (Portrait)</option>
              <option value="1/1">1/1 (Square)</option>
            </select>
          </div>

          <div className="adm-field adm-field-full">
            <MediaUploader
              label={form.type === 'video' ? 'Cover / Poster Image (optional)' : 'Photo *'}
              folder={MEDIA_FOLDERS.GALLERY}
              url={form.src}
              publicId={form.srcPublicId}
              onChange={({ url, publicId }) => setForm({ ...form, src: url, srcPublicId: publicId })}
            />
          </div>

          {form.type === 'video' && (
            <>
              <div className="adm-field adm-field-full">
                <MediaUploader
                  label="Upload Video File (Cloudinary)"
                  folder={MEDIA_FOLDERS.GALLERY}
                  resourceType="video"
                  url={form.videoSrc}
                  publicId={form.videoPublicId}
                  onChange={({ url, publicId }) =>
                    setForm({ ...form, videoSrc: url, videoPublicId: publicId })
                  }
                />
              </div>

              <div className="adm-field adm-field-full">
                <label className="adm-label" htmlFor="gal-embed">
                  Or External Video Embed URL (YouTube / Vimeo)
                </label>
                <input
                  id="gal-embed"
                  className="adm-input"
                  value={form.embedUrl}
                  onChange={(e) => setForm({ ...form, embedUrl: e.target.value })}
                  placeholder="https://www.youtube.com/embed/..."
                />
              </div>
            </>
          )}

          <div className="adm-field">
            <label className="adm-label" htmlFor="gal-order">
              Display Order
            </label>
            <input
              id="gal-order"
              type="number"
              min={0}
              className="adm-input"
              value={form.displayOrder}
              onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
            />
          </div>

          <div className="adm-field" style={{ justifyContent: 'center', gap: '0.45rem' }}>
            <label className="adm-checkbox-row">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              Published on public website
            </label>
            <label className="adm-checkbox-row">
              <input
                type="checkbox"
                checked={form.placeholder}
                onChange={(e) => setForm({ ...form, placeholder: e.target.checked })}
              />
              Mark as placeholder data
            </label>
          </div>
        </div>
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Gallery Item"
        message={`Delete "${deleteTarget?.caption}"? This cannot be undone.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
