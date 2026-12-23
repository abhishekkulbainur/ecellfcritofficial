import { useCallback, useEffect, useState } from 'react';
import { Edit2, Eye, EyeOff, Plus, Trash2, Users } from 'lucide-react';
import { teamApi } from '../../api/adminApi';
import { MEDIA_FOLDERS } from '../../config/media';
import ConfirmDialog from '../components/ConfirmDialog';
import FormModal from '../components/FormModal';
import MediaUploader from '../components/MediaUploader';
import RecordPreview from '../components/RecordPreview';
import useFormDraft from '../hooks/useFormDraft';

const GROUP_LABELS = {
  faculty: 'Faculty Advisors',
  core: 'Core Student Council',
  department_head: 'Department Heads',
  department_member: 'Department Members',
};

const EMPTY_MEMBER = {
  group: 'core',
  departmentId: '',
  name: '',
  designation: '',
  departmentLabel: '',
  bio: '',
  photo: null,
  photoPublicId: null,
  linkedin: '',
  email: '',
  phone: '',
  placeholder: false,
  displayOrder: 0,
  isActive: true,
};

const EMPTY_DEPT = {
  name: '',
  displayOrder: 0,
  isActive: true,
};

const buildMemberBaseline = (m, count) =>
  m
    ? {
        group: m.group || 'core',
        departmentId: m.departmentId || '',
        name: m.name || '',
        designation: m.designation || '',
        departmentLabel: m.departmentLabel || '',
        bio: m.bio || '',
        photo: m.photo || null,
        photoPublicId: m.photoPublicId || null,
        linkedin: m.linkedin || '',
        email: m.email || '',
        phone: m.phone || '',
        placeholder: Boolean(m.placeholder),
        displayOrder: m.displayOrder ?? 0,
        isActive: Boolean(m.isActive),
      }
    : { ...EMPTY_MEMBER, displayOrder: count };

export default function TeamPage() {
  const [tab, setTab] = useState('members');
  const [groupFilter, setGroupFilter] = useState('all');
  const [members, setMembers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [memberModal, setMemberModal] = useState(false);
  const [memberMode, setMemberMode] = useState('edit');
  const [editingMember, setEditingMember] = useState(null);
  const [memberForm, setMemberForm] = useState(EMPTY_MEMBER);

  const [deptModal, setDeptModal] = useState(false);
  const [editingDeptId, setEditingDeptId] = useState(null);
  const [deptForm, setDeptForm] = useState(EMPTY_DEPT);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { savedAt, restored, clearDraft } = useFormDraft(
    'team-member',
    editingMember ? editingMember.id : 'new',
    memberForm,
    setMemberForm,
    memberModal
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [mRes, dRes] = await Promise.all([teamApi.listMembers(), teamApi.listDepartments()]);
      setMembers(mRes.members || []);
      setDepartments(dRes.departments || []);
    } catch (err) {
      setError(err.message || 'Failed to load team data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateMember = () => {
    setEditingMember(null);
    setMemberForm(buildMemberBaseline(null, members.length));
    setFormError('');
    setMemberMode('edit');
    setMemberModal(true);
  };

  const openEditMember = (m) => {
    setEditingMember(m);
    setMemberForm(buildMemberBaseline(m, members.length));
    setFormError('');
    setMemberMode('edit');
    setMemberModal(true);
  };

  const saveMemberWithPublish = async (publishFlag, e) => {
    if (e?.preventDefault) e.preventDefault();
    setFormError('');

    if (memberForm.name.trim().length < 2 || memberForm.designation.trim().length < 2) {
      setFormError('Please enter both Full Name and Role / Designation.');
      setMemberMode('edit');
      return;
    }

    setSaving(true);
    const shouldPublish = typeof publishFlag === 'boolean' ? publishFlag : Boolean(memberForm.isActive);

    const payload = {
      group: memberForm.group,
      departmentId: memberForm.departmentId || null,
      name: memberForm.name.trim(),
      designation: memberForm.designation.trim(),
      departmentLabel: memberForm.departmentLabel.trim(),
      bio: memberForm.bio.trim(),
      photo: memberForm.photo || null,
      photoPublicId: memberForm.photo ? memberForm.photoPublicId || null : null,
      linkedin: memberForm.linkedin.trim(),
      email: memberForm.email.trim(),
      phone: memberForm.phone.trim(),
      placeholder: Boolean(memberForm.placeholder),
      displayOrder: Number(memberForm.displayOrder) || 0,
      isActive: shouldPublish,
    };

    try {
      if (editingMember) {
        await teamApi.updateMember(editingMember.id, payload);
        setNotice(`"${payload.name}" ${shouldPublish ? 'updated and visible on website' : 'saved as hidden draft'}.`);
      } else {
        await teamApi.createMember(payload);
        setNotice(`"${payload.name}" ${shouldPublish ? 'added to live website' : 'saved as draft'}.`);
      }
      clearDraft();
      setMemberModal(false);
      await loadData();
    } catch (err) {
      setFormError(err.message || 'Could not save team member.');
    } finally {
      setSaving(false);
    }
  };

  const openCreateDept = () => {
    setEditingDeptId(null);
    setDeptForm({ ...EMPTY_DEPT, displayOrder: departments.length });
    setFormError('');
    setDeptModal(true);
  };

  const openEditDept = (d) => {
    setEditingDeptId(d.id);
    setDeptForm({
      name: d.name || '',
      displayOrder: d.displayOrder ?? 0,
      isActive: Boolean(d.isActive),
    });
    setFormError('');
    setDeptModal(true);
  };

  const saveDeptWithPublish = async (publishFlag, e) => {
    if (e?.preventDefault) e.preventDefault();
    setFormError('');
    setSaving(true);
    const shouldPublish = typeof publishFlag === 'boolean' ? publishFlag : Boolean(deptForm.isActive);

    const payload = {
      name: deptForm.name.trim(),
      displayOrder: Number(deptForm.displayOrder) || 0,
      isActive: shouldPublish,
    };

    try {
      if (editingDeptId) {
        await teamApi.updateDepartment(editingDeptId, payload);
        setNotice('Department updated successfully.');
      } else {
        await teamApi.createDepartment(payload);
        setNotice('Department added successfully.');
      }
      setDeptModal(false);
      await loadData();
    } catch (err) {
      setFormError(err.message || 'Could not save department.');
    } finally {
      setSaving(false);
    }
  };

  const toggleMemberActive = async (m) => {
    setError('');
    try {
      await teamApi.updateMember(m.id, { isActive: !m.isActive });
      setNotice(`"${m.name}" ${!m.isActive ? 'is now live on website' : 'moved to Draft (Hidden)'}.`);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    }
  };

  const toggleDeptActive = async (d) => {
    setError('');
    try {
      await teamApi.updateDepartment(d.id, { isActive: !d.isActive });
      setNotice(`Department "${d.name}" ${!d.isActive ? 'is now live on website' : 'moved to Draft (Hidden)'}.`);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to update department status.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.kind === 'dept') {
        await teamApi.removeDepartment(deleteTarget.item.id);
        setNotice(`Deleted department "${deleteTarget.item.name}".`);
      } else {
        await teamApi.removeMember(deleteTarget.item.id);
        setNotice(`Deleted member "${deleteTarget.item.name}".`);
      }
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to delete record.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const filteredMembers = members.filter((m) => (groupFilter === 'all' ? true : m.group === groupFilter));

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <h2 className="adm-page-title">Team &amp; Departments</h2>
          <p className="adm-page-desc">
            Manage faculty advisors, core student council, department heads, members, and E-Cell departments.
          </p>
        </div>
        {tab === 'members' ? (
          <button type="button" className="adm-btn adm-btn-primary" onClick={openCreateMember}>
            <Plus size={16} aria-hidden="true" />
            Add Team Member
          </button>
        ) : (
          <button type="button" className="adm-btn adm-btn-primary" onClick={openCreateDept}>
            <Plus size={16} aria-hidden="true" />
            Add Department
          </button>
        )}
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
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'members'}
            className={`adm-tab ${tab === 'members' ? 'active' : ''}`}
            onClick={() => setTab('members')}
          >
            Team Members ({members.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'departments'}
            className={`adm-tab ${tab === 'departments' ? 'active' : ''}`}
            onClick={() => setTab('departments')}
          >
            Departments ({departments.length})
          </button>
        </div>

        {tab === 'members' && (
          <select
            className="adm-select"
            style={{ width: 'auto', minWidth: '205px' }}
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            aria-label="Filter team members by group"
          >
            <option value="all">All Team Groups</option>
            {Object.entries(GROUP_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <div className="adm-card">Loading team records...</div>
      ) : tab === 'members' ? (
        filteredMembers.length === 0 ? (
          <div className="adm-card adm-empty">No team members found in this group.</div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Section</th>
                  <th>Department</th>
                  <th>Website Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <div className="adm-cell-main">
                        {m.photo ? (
                          <img src={m.photo} alt="" className="adm-thumb" />
                        ) : (
                          <div className="adm-thumb" style={{ display: 'grid', placeItems: 'center', color: 'var(--muted)' }}>
                            <Users size={18} />
                          </div>
                        )}
                        <div>
                          <div style={{ fontWeight: 600 }}>{m.name}</div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{m.designation}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="adm-badge adm-badge-blue">{GROUP_LABELS[m.group] || m.group}</span>
                    </td>
                    <td>{m.departmentRef?.name || m.departmentLabel || '—'}</td>
                    <td>
                      <button
                        type="button"
                        className={`adm-badge ${m.isActive ? 'adm-badge-green' : 'adm-badge-muted'}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                        onClick={() => toggleMemberActive(m)}
                      >
                        {m.isActive ? <Eye size={13} /> : <EyeOff size={13} />}
                        {m.isActive ? 'Live on Site' : 'Draft (Hidden)'}
                      </button>
                    </td>
                    <td>
                      <div className="adm-row-actions">
                        <button
                          type="button"
                          className="adm-btn adm-btn-outline adm-btn-sm"
                          onClick={() => openEditMember(m)}
                        >
                          <Edit2 size={14} aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn--danger-ghost adm-btn-sm"
                          onClick={() => setDeleteTarget({ kind: 'member', item: m })}
                          aria-label={`Delete ${m.name}`}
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
        )
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Department Name</th>
                <th>Display Order</th>
                <th>Website Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((d) => (
                <tr key={d.id}>
                  <td style={{ fontWeight: 600 }}>{d.name}</td>
                  <td>#{d.displayOrder}</td>
                  <td>
                    <button
                      type="button"
                      className={`adm-badge ${d.isActive ? 'adm-badge-green' : 'adm-badge-muted'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                      onClick={() => toggleDeptActive(d)}
                    >
                      {d.isActive ? <Eye size={13} /> : <EyeOff size={13} />}
                      {d.isActive ? 'Live on Site' : 'Draft (Hidden)'}
                    </button>
                  </td>
                  <td>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-btn adm-btn-outline adm-btn-sm"
                        onClick={() => openEditDept(d)}
                      >
                        <Edit2 size={14} aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn--danger-ghost adm-btn-sm"
                        onClick={() => setDeleteTarget({ kind: 'dept', item: d })}
                        aria-label={`Delete ${d.name}`}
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

      {/* Member Modal */}
      <FormModal
        open={memberModal}
        title={editingMember ? 'Edit Team Member' : 'Add Team Member'}
        onClose={() => !saving && setMemberModal(false)}
        onSubmit={(e) => saveMemberWithPublish(undefined, e)}
        saving={saving}
        mode={memberMode}
        onModeChange={setMemberMode}
        previewRender={<RecordPreview type="member" data={memberForm} />}
        onSaveDraft={() => saveMemberWithPublish(false)}
        onPublish={() => saveMemberWithPublish(true)}
        isCurrentlyPublished={editingMember ? Boolean(memberForm.isActive) : undefined}
        autosaveAt={savedAt}
        draftRestored={restored}
        onDiscardDraft={() => {
          clearDraft();
          setMemberForm(buildMemberBaseline(editingMember, members.length));
        }}
      >
        {formError && (
          <div className="adm-alert adm-alert-error" role="alert">
            <span>{formError}</span>
          </div>
        )}
        <div className="adm-form-grid">
          <div className="adm-section-box adm-field-full">
            <h4 className="adm-section-title">1. Role &amp; Department</h4>
            <div className="adm-form-grid">
              <div className="adm-field">
                <label className="adm-label" htmlFor="tm-name">
                  Full Name *
                </label>
                <input
                  id="tm-name"
                  className="adm-input"
                  value={memberForm.name}
                  onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                  required
                  minLength={2}
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="tm-desig">
                  Role / Designation *
                </label>
                <input
                  id="tm-desig"
                  className="adm-input"
                  value={memberForm.designation}
                  onChange={(e) => setMemberForm({ ...memberForm, designation: e.target.value })}
                  required
                  minLength={2}
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="tm-group">
                  Website Section *
                </label>
                <select
                  id="tm-group"
                  className="adm-select"
                  value={memberForm.group}
                  onChange={(e) => setMemberForm({ ...memberForm, group: e.target.value })}
                >
                  {Object.entries(GROUP_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="tm-dept">
                  Department (optional)
                </label>
                <select
                  id="tm-dept"
                  className="adm-select"
                  value={memberForm.departmentId}
                  onChange={(e) => setMemberForm({ ...memberForm, departmentId: e.target.value })}
                >
                  <option value="">None / General</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="tm-deptlabel">
                  Department / Branch Label
                </label>
                <input
                  id="tm-deptlabel"
                  className="adm-input"
                  value={memberForm.departmentLabel}
                  onChange={(e) => setMemberForm({ ...memberForm, departmentLabel: e.target.value })}
                  placeholder="e.g., Mechanical / Computer Engg"
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="tm-order">
                  Display Order (0 shows first)
                </label>
                <input
                  id="tm-order"
                  type="number"
                  min={0}
                  className="adm-input"
                  value={memberForm.displayOrder}
                  onChange={(e) => setMemberForm({ ...memberForm, displayOrder: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="adm-section-box adm-field-full">
            <h4 className="adm-section-title">2. Profile Photo &amp; Bio</h4>
            <div className="adm-form-grid">
              <div className="adm-field adm-field-full">
                <MediaUploader
                  label="Profile Photograph"
                  folder={MEDIA_FOLDERS.TEAM}
                  url={memberForm.photo}
                  publicId={memberForm.photoPublicId}
                  onChange={({ url, publicId }) =>
                    setMemberForm({ ...memberForm, photo: url, photoPublicId: publicId })
                  }
                />
              </div>

              <div className="adm-field adm-field-full">
                <label className="adm-label" htmlFor="tm-bio">
                  Short Bio (optional)
                </label>
                <textarea
                  id="tm-bio"
                  className="adm-textarea"
                  value={memberForm.bio}
                  onChange={(e) => setMemberForm({ ...memberForm, bio: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="adm-section-box adm-field-full">
            <h4 className="adm-section-title">3. Contact Links (optional)</h4>
            <div className="adm-form-grid">
              <div className="adm-field">
                <label className="adm-label" htmlFor="tm-linkedin">
                  LinkedIn Profile Link
                </label>
                <input
                  id="tm-linkedin"
                  className="adm-input"
                  value={memberForm.linkedin}
                  onChange={(e) => setMemberForm({ ...memberForm, linkedin: e.target.value })}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="tm-email">
                  Email Address
                </label>
                <input
                  id="tm-email"
                  type="email"
                  className="adm-input"
                  value={memberForm.email}
                  onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="tm-phone">
                  Phone Number
                </label>
                <input
                  id="tm-phone"
                  className="adm-input"
                  value={memberForm.phone}
                  onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })}
                />
              </div>

              <div className="adm-field" style={{ justifyContent: 'center' }}>
                <label className="adm-checkbox-row">
                  <input
                    type="checkbox"
                    checked={memberForm.placeholder}
                    onChange={(e) => setMemberForm({ ...memberForm, placeholder: e.target.checked })}
                  />
                  Mark as sample/placeholder entry
                </label>
              </div>
            </div>
          </div>
        </div>
      </FormModal>

      {/* Department Modal */}
      <FormModal
        open={deptModal}
        title={editingDeptId ? 'Edit Department' : 'Add Department'}
        onClose={() => !saving && setDeptModal(false)}
        onSubmit={(e) => saveDeptWithPublish(undefined, e)}
        saving={saving}
        onSaveDraft={() => saveDeptWithPublish(false)}
        onPublish={() => saveDeptWithPublish(true)}
        isCurrentlyPublished={editingDeptId ? Boolean(deptForm.isActive) : undefined}
      >
        {formError && (
          <div className="adm-alert adm-alert-error" role="alert">
            <span>{formError}</span>
          </div>
        )}
        <div className="adm-form-grid">
          <div className="adm-field adm-field-full">
            <label className="adm-label" htmlFor="dept-name">
              Department Name *
            </label>
            <input
              id="dept-name"
              className="adm-input"
              value={deptForm.name}
              onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
              required
              minLength={2}
            />
          </div>
          <div className="adm-field">
            <label className="adm-label" htmlFor="dept-order">
              Display Order
            </label>
            <input
              id="dept-order"
              type="number"
              min={0}
              className="adm-input"
              value={deptForm.displayOrder}
              onChange={(e) => setDeptForm({ ...deptForm, displayOrder: e.target.value })}
            />
          </div>
        </div>
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.kind === 'dept' ? 'Delete Department Permanently' : 'Delete Team Member Permanently'}
        message={`Delete "${deleteTarget?.item?.name}"? To temporarily hide it instead, cancel and switch its status to Draft (Hidden).`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
