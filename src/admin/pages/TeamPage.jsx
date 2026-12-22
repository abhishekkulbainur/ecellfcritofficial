import { useCallback, useEffect, useState } from 'react';
import { Edit2, Eye, EyeOff, Plus, Trash2, Users } from 'lucide-react';
import { teamApi } from '../../api/adminApi';
import { MEDIA_FOLDERS } from '../../config/media';
import ConfirmDialog from '../components/ConfirmDialog';
import FormModal from '../components/FormModal';
import MediaUploader from '../components/MediaUploader';

const GROUP_LABELS = {
  faculty: 'Faculty',
  core: 'Core Council',
  department_head: 'Department Head',
  department_member: 'Department Member',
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

export default function TeamPage() {
  const [tab, setTab] = useState('members');
  const [groupFilter, setGroupFilter] = useState('all');
  const [members, setMembers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Member modal
  const [memberModal, setMemberModal] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [memberForm, setMemberForm] = useState(EMPTY_MEMBER);

  // Dept modal
  const [deptModal, setDeptModal] = useState(false);
  const [editingDeptId, setEditingDeptId] = useState(null);
  const [deptForm, setDeptForm] = useState(EMPTY_DEPT);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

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
    setEditingMemberId(null);
    setMemberForm({ ...EMPTY_MEMBER, displayOrder: members.length });
    setFormError('');
    setMemberModal(true);
  };

  const openEditMember = (m) => {
    setEditingMemberId(m.id);
    setMemberForm({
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
    });
    setFormError('');
    setMemberModal(true);
  };

  const handleSaveMember = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);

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
      isActive: Boolean(memberForm.isActive),
    };

    try {
      if (editingMemberId) {
        await teamApi.updateMember(editingMemberId, payload);
        setNotice('Team member updated successfully.');
      } else {
        await teamApi.createMember(payload);
        setNotice('Team member added successfully.');
      }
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

  const handleSaveDept = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    const payload = {
      name: deptForm.name.trim(),
      displayOrder: Number(deptForm.displayOrder) || 0,
      isActive: Boolean(deptForm.isActive),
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
      setNotice(`Member "${m.name}" ${!m.isActive ? 'published' : 'hidden'}.`);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    }
  };

  const toggleDeptActive = async (d) => {
    setError('');
    try {
      await teamApi.updateDepartment(d.id, { isActive: !d.isActive });
      setNotice(`Department "${d.name}" ${!d.isActive ? 'published' : 'hidden'}.`);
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
          <h2 className="adm-page-title">Team & Departments</h2>
          <p className="adm-page-desc">
            Manage faculty mentors, core council members, department heads, members, and departments.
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
            Members ({members.length})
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
            style={{ width: 'auto', minWidth: '185px' }}
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            aria-label="Filter team members by group"
          >
            <option value="all">All Groups</option>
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
                  <th>Group</th>
                  <th>Department</th>
                  <th>Visibility</th>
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
                          <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{m.designation}</div>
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
                        {m.isActive ? 'Published' : 'Hidden'}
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
                <th>Order</th>
                <th>Visibility</th>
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
                      {d.isActive ? 'Published' : 'Hidden'}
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
        title={editingMemberId ? 'Edit Team Member' : 'Add Team Member'}
        onClose={() => !saving && setMemberModal(false)}
        onSubmit={handleSaveMember}
        saving={saving}
        submitLabel={editingMemberId ? 'Update Member' : 'Add Member'}
      >
        {formError && (
          <div className="adm-alert adm-alert-error" role="alert">
            <span>{formError}</span>
          </div>
        )}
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
              Designation / Role *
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
              Team Group *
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
              Department / Faculty Label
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
              Display Order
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

          <div className="adm-field adm-field-full">
            <label className="adm-label" htmlFor="tm-bio">
              Bio
            </label>
            <textarea
              id="tm-bio"
              className="adm-textarea"
              value={memberForm.bio}
              onChange={(e) => setMemberForm({ ...memberForm, bio: e.target.value })}
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="tm-linkedin">
              LinkedIn URL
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
              Email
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
              Phone
            </label>
            <input
              id="tm-phone"
              className="adm-input"
              value={memberForm.phone}
              onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })}
            />
          </div>

          <div className="adm-field" style={{ justifyContent: 'center', gap: '0.45rem' }}>
            <label className="adm-checkbox-row">
              <input
                type="checkbox"
                checked={memberForm.isActive}
                onChange={(e) => setMemberForm({ ...memberForm, isActive: e.target.checked })}
              />
              Published on public website
            </label>
            <label className="adm-checkbox-row">
              <input
                type="checkbox"
                checked={memberForm.placeholder}
                onChange={(e) => setMemberForm({ ...memberForm, placeholder: e.target.checked })}
              />
              Mark as placeholder data
            </label>
          </div>

          <div className="adm-field adm-field-full">
            <MediaUploader
              label="Member Photo"
              folder={MEDIA_FOLDERS.TEAM}
              url={memberForm.photo}
              publicId={memberForm.photoPublicId}
              onChange={({ url, publicId }) =>
                setMemberForm({ ...memberForm, photo: url, photoPublicId: publicId })
              }
            />
          </div>
        </div>
      </FormModal>

      {/* Department Modal */}
      <FormModal
        open={deptModal}
        title={editingDeptId ? 'Edit Department' : 'Add Department'}
        onClose={() => !saving && setDeptModal(false)}
        onSubmit={handleSaveDept}
        saving={saving}
        submitLabel={editingDeptId ? 'Update Department' : 'Create Department'}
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
          <div className="adm-field" style={{ justifyContent: 'center' }}>
            <label className="adm-checkbox-row">
              <input
                type="checkbox"
                checked={deptForm.isActive}
                onChange={(e) => setDeptForm({ ...deptForm, isActive: e.target.checked })}
              />
              Published on public website
            </label>
          </div>
        </div>
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.kind === 'dept' ? 'Delete Department' : 'Delete Team Member'}
        message={`Delete "${deleteTarget?.item?.name}"? This cannot be undone.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
