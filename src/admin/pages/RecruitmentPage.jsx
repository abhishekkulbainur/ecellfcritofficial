import { useCallback, useEffect, useState } from 'react';
import { Briefcase, Edit2, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { recruitmentApi, teamApi } from '../../api/adminApi';
import ConfirmDialog from '../components/ConfirmDialog';
import FormModal from '../components/FormModal';
import IconSelect from '../components/IconSelect';
import RecordPreview from '../components/RecordPreview';
import useFormDraft from '../hooks/useFormDraft';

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

const buildBaseline = (role, count) =>
  role
    ? {
        departmentId: role.departmentId || '',
        departmentName: role.departmentName || role.departmentRef?.name || '',
        icon: role.icon || 'Briefcase',
        title: role.title || '',
        description: role.description || '',
        skillsText: Array.isArray(role.skills) ? role.skills.join(', ') : '',
        isOpen: Boolean(role.isOpen),
        placeholder: Boolean(role.placeholder),
        displayOrder: role.displayOrder ?? 0,
      }
    : { ...EMPTY_FORM, displayOrder: count };

export default function RecruitmentPage() {
  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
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
    'recruitment',
    editingRecord ? editingRecord.id : 'new',
    form,
    setForm,
    modalOpen
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [rRes, dRes] = await Promise.all([recruitmentApi.list(), teamApi.listDepartments()]);
      setRoles(rRes.roles || []);
      setDepartments(dRes.departments || []);
    } catch (err) {
      setError(err.message || 'Failed to load open team roles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingRecord(null);
    setForm(buildBaseline(null, roles.length));
    setFormError('');
    setModalMode('edit');
    setModalOpen(true);
  };

  const openEdit = (role) => {
    setEditingRecord(role);
    setForm(buildBaseline(role, roles.length));
    setFormError('');
    setModalMode('edit');
    setModalOpen(true);
  };

  const saveWithPublish = async (publishFlag, e) => {
    if (e?.preventDefault) e.preventDefault();
    setFormError('');

    if (form.title.trim().length < 2 || form.departmentName.trim().length < 2 || form.description.trim().length < 4) {
      setFormError('Please enter Role Title, Department Name, and Description.');
      setModalMode('edit');
      return;
    }

    setSaving(true);
    const shouldPublish = typeof publishFlag === 'boolean' ? publishFlag : Boolean(form.isOpen);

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
      isOpen: shouldPublish,
      placeholder: Boolean(form.placeholder),
      displayOrder: Number(form.displayOrder) || 0,
    };

    try {
      if (editingRecord) {
        await recruitmentApi.update(editingRecord.id, payload);
        setNotice(`"${payload.title}" ${shouldPublish ? 'updated and open on website' : 'saved as closed draft'}.`);
      } else {
        await recruitmentApi.create(payload);
        setNotice(`"${payload.title}" ${shouldPublish ? 'published in Join Us' : 'saved as draft'}.`);
      }
      clearDraft();
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err.message || 'Could not save position.');
    } finally {
      setSaving(false);
    }
  };

  const toggleOpen = async (role) => {
    setError('');
    try {
      await recruitmentApi.update(role.id, { isOpen: !role.isOpen });
      setNotice(`Role "${role.title}" ${!role.isOpen ? 'is now Open on website' : 'moved to Draft (Closed)'}.`);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to update role status.');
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
          <h2 className="adm-page-title">Team Recruitment Roles</h2>
          <p className="adm-page-desc">
            Manage open positions shown in the &ldquo;Join Us&rdquo; section. Students apply using the link set in Website Settings.
          </p>
        </div>
        <button type="button" className="adm-btn adm-btn-primary" onClick={openCreate}>
          <Plus size={16} aria-hidden="true" />
          Add Open Role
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
        <div className="adm-card">Loading open team roles...</div>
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
                <th>Position Title</th>
                <th>Department</th>
                <th>Skills Looked For</th>
                <th>Website Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{r.title}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                      Display #{r.displayOrder}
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
                      {r.isOpen ? 'Live on Site' : 'Closed / Draft'}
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
        title={editingRecord ? 'Edit Team Role' : 'Add Open Team Role'}
        onClose={() => !saving && setModalOpen(false)}
        onSubmit={(e) => saveWithPublish(undefined, e)}
        saving={saving}
        mode={modalMode}
        onModeChange={setModalMode}
        previewRender={<RecordPreview type="role" data={form} />}
        onSaveDraft={() => saveWithPublish(false)}
        onPublish={() => saveWithPublish(true)}
        isCurrentlyPublished={editingRecord ? Boolean(form.isOpen) : undefined}
        autosaveAt={savedAt}
        draftRestored={restored}
        onDiscardDraft={() => {
          clearDraft();
          setForm(buildBaseline(editingRecord, roles.length));
        }}
      >
        {formError && (
          <div className="adm-alert adm-alert-error" role="alert">
            <span>{formError}</span>
          </div>
        )}
        <div className="adm-form-grid">
          <div className="adm-section-box adm-field-full">
            <h4 className="adm-section-title">1. Role Basics &amp; Department</h4>
            <div className="adm-form-grid">
              <div className="adm-field">
                <label className="adm-label" htmlFor="rec-title">
                  Position Title *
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
                  Role Icon *
                </label>
                <IconSelect
                  id="rec-icon"
                  value={form.icon}
                  onChange={(icon) => setForm({ ...form, icon })}
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="rec-deptref">
                  Select Existing Department (optional)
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
                  <option value="">None / Custom</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="rec-deptname">
                  Department Name Shown on Website *
                </label>
                <input
                  id="rec-deptname"
                  className="adm-input"
                  value={form.departmentName}
                  onChange={(e) => setForm({ ...form, departmentName: e.target.value })}
                  placeholder="Technical, Design, Corporate, PR"
                  required
                  minLength={2}
                />
              </div>
            </div>
          </div>

          <div className="adm-section-box adm-field-full">
            <h4 className="adm-section-title">2. Description &amp; Required Skills</h4>
            <div className="adm-form-grid">
              <div className="adm-field adm-field-full">
                <label className="adm-label" htmlFor="rec-desc">
                  Role Responsibilities *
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
                  Helpful Skills (comma-separated)
                </label>
                <input
                  id="rec-skills"
                  className="adm-input"
                  value={form.skillsText}
                  onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
                  placeholder="React, Figma, Public Speaking, Canva"
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="rec-order">
                  Display Order (0 shows first)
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

              <div className="adm-field" style={{ justifyContent: 'center' }}>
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
        title="Delete Recruitment Role Permanently"
        message={`Delete "${deleteTarget?.title}"? To temporarily close applications instead, cancel and mark it Closed / Draft.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
