import { useCallback, useEffect, useState } from 'react';
import { Edit2, Eye, EyeOff, Lightbulb, Plus, Star, Trash2 } from 'lucide-react';
import { initiativesApi } from '../../api/adminApi';
import { MEDIA_FOLDERS } from '../../config/media';
import ConfirmDialog from '../components/ConfirmDialog';
import FormModal from '../components/FormModal';
import IconSelect from '../components/IconSelect';
import MediaUploader from '../components/MediaUploader';
import RecordPreview from '../components/RecordPreview';
import useFormDraft from '../hooks/useFormDraft';

const EMPTY_FORM = {
  name: '',
  icon: 'Lightbulb',
  featured: false,
  summary: '',
  description: '',
  purpose: '',
  audience: '',
  highlightsText: '',
  image: null,
  imagePublicId: null,
  placeholder: false,
  displayOrder: 0,
  isPublished: true,
};

const buildBaseline = (item, count) =>
  item
    ? {
        name: item.name || '',
        icon: item.icon || 'Lightbulb',
        featured: Boolean(item.featured),
        summary: item.summary || '',
        description: item.description || '',
        purpose: item.purpose || '',
        audience: item.audience || '',
        highlightsText: Array.isArray(item.highlights) ? item.highlights.join('\n') : '',
        image: item.image || null,
        imagePublicId: item.imagePublicId || null,
        placeholder: Boolean(item.placeholder),
        displayOrder: item.displayOrder ?? 0,
        isPublished: Boolean(item.isPublished),
      }
    : { ...EMPTY_FORM, displayOrder: count };

export default function InitiativesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('edit');
  const [editingRecord, setEditingRecord] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { savedAt, restored, clearDraft } = useFormDraft(
    'initiative',
    editingRecord ? editingRecord.id : 'new',
    form,
    setForm,
    modalOpen
  );

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await initiativesApi.list();
      setItems(res.initiatives || []);
    } catch (err) {
      setError(err.message || 'Failed to load programs and initiatives.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const openCreate = () => {
    setEditingRecord(null);
    setForm(buildBaseline(null, items.length));
    setFormError('');
    setModalMode('edit');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingRecord(item);
    setForm(buildBaseline(item, items.length));
    setFormError('');
    setModalMode('edit');
    setModalOpen(true);
  };

  const saveWithPublish = async (publishFlag, e) => {
    if (e?.preventDefault) e.preventDefault();
    setFormError('');

    if (form.name.trim().length < 2 || form.summary.trim().length < 4 || form.description.trim().length < 4 || form.purpose.trim().length < 2 || form.audience.trim().length < 2) {
      setFormError('Please complete all required program fields before saving.');
      setModalMode('edit');
      return;
    }

    setSaving(true);
    const shouldPublish = typeof publishFlag === 'boolean' ? publishFlag : Boolean(form.isPublished);

    const payload = {
      name: form.name.trim(),
      icon: form.icon || 'Lightbulb',
      featured: Boolean(form.featured),
      summary: form.summary.trim(),
      description: form.description.trim(),
      purpose: form.purpose.trim(),
      audience: form.audience.trim(),
      highlights: form.highlightsText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
      image: form.image || null,
      imagePublicId: form.image ? form.imagePublicId || null : null,
      placeholder: Boolean(form.placeholder),
      displayOrder: Number(form.displayOrder) || 0,
      isPublished: shouldPublish,
    };

    try {
      if (editingRecord) {
        await initiativesApi.update(editingRecord.id, payload);
        setNotice(`"${payload.name}" ${shouldPublish ? 'updated and live on website' : 'saved as hidden draft'}.`);
      } else {
        await initiativesApi.create(payload);
        setNotice(`"${payload.name}" ${shouldPublish ? 'published to website' : 'saved as draft'}.`);
      }
      clearDraft();
      setModalOpen(false);
      await loadItems();
    } catch (err) {
      setFormError(err.message || 'Could not save program.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item) => {
    setError('');
    try {
      await initiativesApi.update(item.id, { isPublished: !item.isPublished });
      setNotice(`Program "${item.name}" ${!item.isPublished ? 'is now live on website' : 'moved to Draft (Hidden)'}.`);
      await loadItems();
    } catch (err) {
      setError(err.message || 'Failed to update visibility.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await initiativesApi.remove(deleteTarget.id);
      setNotice(`Deleted program "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadItems();
    } catch (err) {
      setError(err.message || 'Failed to delete program.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <h2 className="adm-page-title">Programs &amp; Initiatives</h2>
          <p className="adm-page-desc">
            Manage E-Cell initiatives, workshops, and featured cards shown on the public website.
          </p>
        </div>
        <button type="button" className="adm-btn adm-btn-primary" onClick={openCreate}>
          <Plus size={16} aria-hidden="true" />
          Add New Program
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

      {loading ? (
        <div className="adm-card">Loading programs...</div>
      ) : items.length === 0 ? (
        <div className="adm-card adm-empty">
          <Lightbulb size={28} style={{ marginBottom: '0.5rem', opacity: 0.6 }} />
          <div>No programs created yet. Click &ldquo;Add New Program&rdquo; to begin.</div>
        </div>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Program Name</th>
                <th>Target Audience</th>
                <th>Homepage Highlight</th>
                <th>Website Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="adm-cell-main">
                      {item.image ? (
                        <img src={item.image} alt="" className="adm-thumb" />
                      ) : (
                        <div className="adm-thumb" style={{ display: 'grid', placeItems: 'center', color: 'var(--muted)' }}>
                          <Lightbulb size={18} />
                        </div>
                      )}
                      <div>
                        <div style={{ fontWeight: 600 }}>{item.name}</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                          Display #{item.displayOrder}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{item.audience}</td>
                  <td>
                    {item.featured ? (
                      <span className="adm-badge adm-badge-gold">
                        <Star size={12} /> Featured on Home
                      </span>
                    ) : (
                      <span className="adm-badge adm-badge-muted">Standard</span>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`adm-badge ${item.isPublished ? 'adm-badge-green' : 'adm-badge-muted'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                      onClick={() => togglePublish(item)}
                      title={item.isPublished ? 'Click to hide from website' : 'Click to publish'}
                    >
                      {item.isPublished ? <Eye size={13} /> : <EyeOff size={13} />}
                      {item.isPublished ? 'Live on Site' : 'Draft (Hidden)'}
                    </button>
                  </td>
                  <td>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-btn adm-btn-outline adm-btn-sm"
                        onClick={() => openEdit(item)}
                      >
                        <Edit2 size={14} aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn--danger-ghost adm-btn-sm"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Delete ${item.name}`}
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
        title={editingRecord ? 'Edit Program / Initiative' : 'Add Program / Initiative'}
        onClose={() => !saving && setModalOpen(false)}
        onSubmit={(e) => saveWithPublish(undefined, e)}
        saving={saving}
        mode={modalMode}
        onModeChange={setModalMode}
        previewRender={<RecordPreview type="initiative" data={form} />}
        onSaveDraft={() => saveWithPublish(false)}
        onPublish={() => saveWithPublish(true)}
        isCurrentlyPublished={editingRecord ? Boolean(form.isPublished) : undefined}
        autosaveAt={savedAt}
        draftRestored={restored}
        onDiscardDraft={() => {
          clearDraft();
          setForm(buildBaseline(editingRecord, items.length));
        }}
      >
        {formError && (
          <div className="adm-alert adm-alert-error" role="alert">
            <span>{formError}</span>
          </div>
        )}

        <div className="adm-form-grid">
          <div className="adm-section-box adm-field-full">
            <h4 className="adm-section-title">1. Program Details</h4>
            <div className="adm-form-grid">
              <div className="adm-field">
                <label className="adm-label" htmlFor="init-name">
                  Program Name *
                </label>
                <input
                  id="init-name"
                  className="adm-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  minLength={2}
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="init-icon">
                  Card Icon *
                </label>
                <IconSelect
                  id="init-icon"
                  value={form.icon}
                  onChange={(icon) => setForm({ ...form, icon })}
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="init-purpose">
                  Main Goal / Purpose *
                </label>
                <input
                  id="init-purpose"
                  className="adm-input"
                  value={form.purpose}
                  onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                  required
                  minLength={2}
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="init-audience">
                  Who Can Attend (Audience) *
                </label>
                <input
                  id="init-audience"
                  className="adm-input"
                  value={form.audience}
                  onChange={(e) => setForm({ ...form, audience: e.target.value })}
                  required
                  minLength={2}
                />
              </div>

              <div className="adm-field adm-field-full">
                <label className="adm-label" htmlFor="init-summary">
                  One-Line Summary *
                </label>
                <input
                  id="init-summary"
                  className="adm-input"
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  required
                  minLength={4}
                />
              </div>

              <div className="adm-field adm-field-full">
                <label className="adm-label" htmlFor="init-desc">
                  Full Program Description *
                </label>
                <textarea
                  id="init-desc"
                  className="adm-textarea"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                  minLength={4}
                />
              </div>

              <div className="adm-field adm-field-full">
                <label className="adm-label" htmlFor="init-highlights">
                  Key Highlights (one bullet point per line)
                </label>
                <textarea
                  id="init-highlights"
                  className="adm-textarea"
                  value={form.highlightsText}
                  onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="adm-section-box adm-field-full">
            <h4 className="adm-section-title">2. Image &amp; Display Preferences</h4>
            <div className="adm-form-grid">
              <div className="adm-field adm-field-full">
                <MediaUploader
                  label="Program Photo (optional)"
                  folder={MEDIA_FOLDERS.INITIATIVES}
                  url={form.image}
                  publicId={form.imagePublicId}
                  onChange={({ url, publicId }) => setForm({ ...form, image: url, imagePublicId: publicId })}
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="init-order">
                  Display Order (0 shows first)
                </label>
                <input
                  id="init-order"
                  type="number"
                  min={0}
                  className="adm-input"
                  value={form.displayOrder}
                  onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                />
              </div>

              <div className="adm-field" style={{ justifyContent: 'center', gap: '0.55rem' }}>
                <label className="adm-checkbox-row">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  Highlight in Featured strip on Home section
                </label>
                <label className="adm-checkbox-row">
                  <input
                    type="checkbox"
                    checked={form.placeholder}
                    onChange={(e) => setForm({ ...form, placeholder: e.target.checked })}
                  />
                  Mark as sample/placeholder entry
                </label>
              </div>
            </div>
          </div>
        </div>
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Program Permanently"
        message={`Delete "${deleteTarget?.name}"? To temporarily hide it instead, cancel and switch its status to Draft (Hidden).`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
