import { useCallback, useEffect, useState } from 'react';
import { Edit2, Eye, EyeOff, Plus, Rocket, Trash2 } from 'lucide-react';
import { startupsApi } from '../../api/adminApi';
import { MEDIA_FOLDERS } from '../../config/media';
import ConfirmDialog from '../components/ConfirmDialog';
import FormModal from '../components/FormModal';
import MediaUploader from '../components/MediaUploader';

const EMPTY_FORM = {
  name: '',
  logo: null,
  logoPublicId: null,
  domain: '',
  status: '',
  foundersText: '',
  description: '',
  achievement: '',
  website: '',
  linkedin: '',
  instagram: '',
  x: '',
  placeholder: false,
  displayOrder: 0,
  isPublished: true,
};

export default function StartupsPage() {
  const [startups, setStartups] = useState([]);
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

  const loadStartups = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await startupsApi.list();
      setStartups(res.startups || []);
    } catch (err) {
      setError(err.message || 'Failed to load startups.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStartups();
  }, [loadStartups]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, displayOrder: startups.length });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (s) => {
    const socials = s.socials || {};
    setEditingId(s.id);
    setForm({
      name: s.name || '',
      logo: s.logo || null,
      logoPublicId: s.logoPublicId || null,
      domain: s.domain || '',
      status: s.status || '',
      foundersText: Array.isArray(s.founders) ? s.founders.join(', ') : '',
      description: s.description || '',
      achievement: s.achievement || '',
      website: s.website || '',
      linkedin: socials.linkedin || '',
      instagram: socials.instagram || '',
      x: socials.x || '',
      placeholder: Boolean(s.placeholder),
      displayOrder: s.displayOrder ?? 0,
      isPublished: Boolean(s.isPublished),
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    const founders = form.foundersText
      .split(/,|\r?\n/)
      .map((f) => f.trim())
      .filter(Boolean);

    if (founders.length === 0) {
      setFormError('Please provide at least one founder name.');
      return;
    }

    setSaving(true);
    const socials = {};
    if (form.linkedin.trim()) socials.linkedin = form.linkedin.trim();
    if (form.instagram.trim()) socials.instagram = form.instagram.trim();
    if (form.x.trim()) socials.x = form.x.trim();

    const payload = {
      name: form.name.trim(),
      logo: form.logo || null,
      logoPublicId: form.logo ? form.logoPublicId || null : null,
      domain: form.domain.trim(),
      status: form.status.trim(),
      founders,
      description: form.description.trim(),
      achievement: form.achievement.trim(),
      website: form.website.trim(),
      socials,
      placeholder: Boolean(form.placeholder),
      displayOrder: Number(form.displayOrder) || 0,
      isPublished: Boolean(form.isPublished),
    };

    try {
      if (editingId) {
        await startupsApi.update(editingId, payload);
        setNotice('Startup updated successfully.');
      } else {
        await startupsApi.create(payload);
        setNotice('Startup created successfully.');
      }
      setModalOpen(false);
      await loadStartups();
    } catch (err) {
      setFormError(err.message || 'Could not save startup.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (s) => {
    setError('');
    try {
      await startupsApi.update(s.id, { isPublished: !s.isPublished });
      setNotice(`Startup "${s.name}" ${!s.isPublished ? 'published' : 'hidden'}.`);
      await loadStartups();
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await startupsApi.remove(deleteTarget.id);
      setNotice(`Deleted startup "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadStartups();
    } catch (err) {
      setError(err.message || 'Failed to delete startup.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <h2 className="adm-page-title">Startups</h2>
          <p className="adm-page-desc">
            Showcase student & alumni startups incubated or supported by E-Cell FCRIT.
          </p>
        </div>
        <button type="button" className="adm-btn adm-btn-primary" onClick={openCreate}>
          <Plus size={16} aria-hidden="true" />
          Add Startup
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
        <div className="adm-card">Loading startups...</div>
      ) : startups.length === 0 ? (
        <div className="adm-card adm-empty">
          <Rocket size={28} style={{ marginBottom: '0.5rem', opacity: 0.6 }} />
          <div>No startups added yet.</div>
        </div>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Startup</th>
                <th>Domain & Stage</th>
                <th>Founders</th>
                <th>Visibility</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {startups.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="adm-cell-main">
                      {s.logo ? (
                        <img src={s.logo} alt="" className="adm-thumb" />
                      ) : (
                        <div className="adm-thumb" style={{ display: 'grid', placeItems: 'center', color: 'var(--muted)' }}>
                          <Rocket size={18} />
                        </div>
                      )}
                      <div>
                        <div style={{ fontWeight: 600 }}>{s.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Order #{s.displayOrder}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div>{s.domain}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{s.status}</div>
                  </td>
                  <td>{Array.isArray(s.founders) ? s.founders.join(', ') : '—'}</td>
                  <td>
                    <button
                      type="button"
                      className={`adm-badge ${s.isPublished ? 'adm-badge-green' : 'adm-badge-muted'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                      onClick={() => togglePublish(s)}
                    >
                      {s.isPublished ? <Eye size={13} /> : <EyeOff size={13} />}
                      {s.isPublished ? 'Published' : 'Hidden'}
                    </button>
                  </td>
                  <td>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-btn adm-btn-outline adm-btn-sm"
                        onClick={() => openEdit(s)}
                      >
                        <Edit2 size={14} aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn--danger-ghost adm-btn-sm"
                        onClick={() => setDeleteTarget(s)}
                        aria-label={`Delete ${s.name}`}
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
        title={editingId ? 'Edit Startup' : 'Add Startup'}
        onClose={() => !saving && setModalOpen(false)}
        onSubmit={handleSave}
        saving={saving}
        submitLabel={editingId ? 'Update Startup' : 'Create Startup'}
      >
        {formError && (
          <div className="adm-alert adm-alert-error" role="alert">
            <span>{formError}</span>
          </div>
        )}
        <div className="adm-form-grid">
          <div className="adm-field">
            <label className="adm-label" htmlFor="st-name">
              Startup Name *
            </label>
            <input
              id="st-name"
              className="adm-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              minLength={2}
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="st-domain">
              Domain / Sector *
            </label>
            <input
              id="st-domain"
              className="adm-input"
              value={form.domain}
              onChange={(e) => setForm({ ...form, domain: e.target.value })}
              placeholder="FinTech / EdTech / Hardware"
              required
              minLength={2}
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="st-status">
              Stage / Status *
            </label>
            <input
              id="st-status"
              className="adm-input"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              placeholder="Incubated / Seed / Revenue"
              required
              minLength={2}
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="st-founders">
              Founders (comma-separated) *
            </label>
            <input
              id="st-founders"
              className="adm-input"
              value={form.foundersText}
              onChange={(e) => setForm({ ...form, foundersText: e.target.value })}
              placeholder="Aarav Mehta, Priya Nair"
              required
            />
          </div>

          <div className="adm-field adm-field-full">
            <label className="adm-label" htmlFor="st-desc">
              Description *
            </label>
            <textarea
              id="st-desc"
              className="adm-textarea"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
              minLength={4}
            />
          </div>

          <div className="adm-field adm-field-full">
            <label className="adm-label" htmlFor="st-ach">
              Key Achievement / Milestone
            </label>
            <input
              id="st-ach"
              className="adm-input"
              value={form.achievement}
              onChange={(e) => setForm({ ...form, achievement: e.target.value })}
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="st-web">
              Website URL
            </label>
            <input
              id="st-web"
              className="adm-input"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://..."
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="st-li">
              LinkedIn URL
            </label>
            <input
              id="st-li"
              className="adm-input"
              value={form.linkedin}
              onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
              placeholder="https://linkedin.com/company/..."
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="st-ig">
              Instagram URL
            </label>
            <input
              id="st-ig"
              className="adm-input"
              value={form.instagram}
              onChange={(e) => setForm({ ...form, instagram: e.target.value })}
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="st-order">
              Display Order
            </label>
            <input
              id="st-order"
              type="number"
              min={0}
              className="adm-input"
              value={form.displayOrder}
              onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
            />
          </div>

          <div className="adm-field adm-field-full">
            <MediaUploader
              label="Startup Logo"
              folder={MEDIA_FOLDERS.STARTUPS}
              url={form.logo}
              publicId={form.logoPublicId}
              onChange={({ url, publicId }) => setForm({ ...form, logo: url, logoPublicId: publicId })}
            />
          </div>

          <div className="adm-field adm-field-full" style={{ gap: '0.45rem' }}>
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
        title="Delete Startup"
        message={`Delete "${deleteTarget?.name}"? This cannot be undone.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
