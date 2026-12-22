import { useCallback, useEffect, useState } from 'react';
import { Briefcase, Edit2, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { recruitmentApi, teamApi } from '../../api/adminApi';
import ConfirmDialog from '../components/ConfirmDialog';
import FormModal from '../components/FormModal';
import IconSelect from '../components/IconSelect';

const EMPTY_FORM = {
  departmentId: '',
  departmentName: '',
  icon: 'Briefcase',
  title: '',
  description: '',
  skillsText: '',
  isOpen: true,
  placeholder: false,
  displayOrder: 0,
};

export default function RecruitmentPage() {
  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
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

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [rRes, dRes] = await Promise.all([recruitmentApi.list(), teamApi.listDepartments()]);
      setRoles(rRes.roles || []);
      setDepartments(dRes.departments || []);
    } catch (err) {
      setError(err.message || 'Failed to load recruitment roles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, displayOrder: roles.length });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (role) => {
    setEditingId(role.id);
    setForm({
      departmentId: role.departmentId || '',
      departmentName: role.departmentName || role.departmentRef?.name || '',
      icon: role.icon || 'Briefcase',
      title: role.title || '',
      description: role.description || '',
      skillsText: Array.isArray(role.skills) ? role.skills.join(', ') : '',
      isOpen: Boolean(role.isOpen),
      placeholder: Boolean(role.placeholder),
      displayOrder: role.displayOrder ?? 0,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    const payload = {
      departmentId: form.departmentId || null,
      departmentName: form.departmentName.trim(),
      icon: form.icon || 'Briefcase',
      title: form.title.trim(),
      description: form.description.trim(),
      skills: form.skillsText
        .split(/,|\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      isOpen: Boolean(form.isOpen),
      placeholder: Boolean(form.placeholder),
      displayOrder: Number(form.displayOrder) || 0,
    };

    try {
      if (editingId) {
        await recruitmentApi.update(editingId, payload);
        setNotice('Recruitment role updated successfully.');
      } else {
        await recruitmentApi.create(payload);
        setNotice('Recruitment role created successfully.');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err.message || 'Could not save recruitment role.');
    } finally {
      setSaving(false);
    }
  };

  const toggleOpen = async (role) => {
    setError('');
    try {
      await recruitmentApi.update(role.id, { isOpen: !role.isOpen });
      setNotice(`Role "${role.title}" ${!role.isOpen ? 'opened / published' : 'closed / hidden'}.`);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to update role visibility.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await recruitmentApi.remove(deleteTarget.id);
      setNotice(`Deleted role "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to delete role.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <h2 className="adm-page-title">Recruitment Roles</h2>
          <p className="adm-page-desc">
            Manage open team positions shown in the Join Us section (external application link configured in Site Settings).
          </p>
        </div>
        <button type="button" className="adm-btn adm-btn-primary" onClick={openCreate}>
          <Plus size={16} aria-hidden="true" />
          Add Role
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
        <div className="adm-card">Loading recruitment roles...</div>
      ) : roles.length === 0 ? (
        <div className="adm-card adm-empty">
          <Briefcase size={28} style={{ marginBottom: '0.5rem', opacity: 0.6 }} />
          <div>No recruitment roles added yet.</div>
        </div>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Role Title</th>
                <th>Department</th>
                <th>Skills</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{r.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                      Icon: {r.icon} · Order #{r.displayOrder}
                    </div>
                  </td>
                  <td>{r.departmentRef?.name || r.departmentName}</td>
                  <td>{Array.isArray(r.skills) && r.skills.length ? r.skills.join(', ') : '—'}</td>
                  <td>
                    <button
                      type="button"
                      className={`adm-badge ${r.isOpen ? 'adm-badge-green' : 'adm-badge-muted'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                      onClick={() => toggleOpen(r)}
                    >
                      {r.isOpen ? <Eye size={13} /> : <EyeOff size={13} />}
                      {r.isOpen ? 'Open / Published' : 'Closed / Hidden'}
                    </button>
                  </td>
                  <td>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-btn adm-btn-outline adm-btn-sm"
                        onClick={() => openEdit(r)}
                      >
                        <Edit2 size={14} aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn--danger-ghost adm-btn-sm"
                        onClick={() => setDeleteTarget(r)}
                        aria-label={`Delete ${r.title}`}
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
        title={editingId ? 'Edit Recruitment Role' : 'Add Recruitment Role'}
        onClose={() => !saving && setModalOpen(false)}
        onSubmit={handleSave}
        saving={saving}
        submitLabel={editingId ? 'Update Role' : 'Create Role'}
      >
        {formError && (
          <div className="adm-alert adm-alert-error" role="alert">
            <span>{formError}</span>
          </div>
        )}
        <div className="adm-form-grid">
          <div className="adm-field">
            <label className="adm-label" htmlFor="rec-title">
              Role Title *
            </label>
            <input
              id="rec-title"
              className="adm-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              minLength={2}
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="rec-icon">
              Icon *
            </label>
            <IconSelect
              id="rec-icon"
              value={form.icon}
              onChange={(icon) => setForm({ ...form, icon })}
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="rec-deptref">
              Link Department (optional)
            </label>
            <select
              id="rec-deptref"
              className="adm-select"
              value={form.departmentId}
              onChange={(e) => {
                const dept = departments.find((d) => d.id === e.target.value);
                setForm({
                  ...form,
                  departmentId: e.target.value,
                  departmentName: dept ? dept.name : form.departmentName,
                });
              }}
            >
              <option value="">None</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="rec-deptname">
              Department Display Name *
            </label>
            <input
              id="rec-deptname"
              className="adm-input"
              value={form.departmentName}
              onChange={(e) => setForm({ ...form, departmentName: e.target.value })}
              placeholder="Technical / Design / Corporate"
              required
              minLength={2}
            />
          </div>

          <div className="adm-field adm-field-full">
            <label className="adm-label" htmlFor="rec-desc">
              Description *
            </label>
            <textarea
              id="rec-desc"
              className="adm-textarea"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
              minLength={4}
            />
          </div>

          <div className="adm-field adm-field-full">
            <label className="adm-label" htmlFor="rec-skills">
              Skills (comma-separated)
            </label>
            <input
              id="rec-skills"
              className="adm-input"
              value={form.skillsText}
              onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
              placeholder="React, Figma, Communication"
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="rec-order">
              Display Order
            </label>
            <input
              id="rec-order"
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
                checked={form.isOpen}
                onChange={(e) => setForm({ ...form, isOpen: e.target.checked })}
              />
              Open & published on website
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
        title="Delete Recruitment Role"
        message={`Delete "${deleteTarget?.title}"? This cannot be undone.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
