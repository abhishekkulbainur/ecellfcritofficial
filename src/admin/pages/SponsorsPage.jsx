import { useCallback, useEffect, useState } from 'react';
import { Edit2, Eye, EyeOff, Handshake, Plus, Trash2 } from 'lucide-react';
import { sponsorsApi } from '../../api/adminApi';
import { MEDIA_FOLDERS } from '../../config/media';
import ConfirmDialog from '../components/ConfirmDialog';
import FormModal from '../components/FormModal';
import IconSelect from '../components/IconSelect';
import MediaUploader from '../components/MediaUploader';
import RecordPreview from '../components/RecordPreview';
import useFormDraft from '../hooks/useFormDraft';

const EMPTY_ITEM = {
  groupId: '',
  name: '',
  logo: null,
  logoPublicId: null,
  url: '',
  placeholder: false,
  displayOrder: 0,
  isPublished: true,
};

const EMPTY_GROUP = {
  kind: 'sponsor',
  name: '',
  size: 'md',
  icon: '',
  displayOrder: 0,
};

const buildItemBaseline = (item, groups, count) =>
  item
    ? {
        groupId: item.groupId || item.group?.id || '',
        name: item.name || '',
        logo: item.logo || null,
        logoPublicId: item.logoPublicId || null,
        url: item.url || '',
        placeholder: Boolean(item.placeholder),
        displayOrder: item.displayOrder ?? 0,
        isPublished: Boolean(item.isPublished),
      }
    : { ...EMPTY_ITEM, groupId: groups[0]?.id || '', displayOrder: count };

export default function SponsorsPage() {
  const [tab, setTab] = useState('items');
  const [groupFilter, setGroupFilter] = useState('all');
  const [groups, setGroups] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [itemModal, setItemModal] = useState(false);
  const [itemMode, setItemMode] = useState('edit');
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm] = useState(EMPTY_ITEM);

  const [groupModal, setGroupModal] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState(null);
  const [groupForm, setGroupForm] = useState(EMPTY_GROUP);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { savedAt, restored, clearDraft } = useFormDraft(
    'sponsor',
    editingItem ? editingItem.id : 'new',
    itemForm,
    setItemForm,
    itemModal
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [gRes, iRes] = await Promise.all([sponsorsApi.listGroups(), sponsorsApi.listItems()]);
      setGroups(gRes.groups || []);
      setItems(iRes.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load sponsors and partners.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateItem = () => {
    setEditingItem(null);
    setItemForm(buildItemBaseline(null, groups, items.length));
    setFormError('');
    setItemMode('edit');
    setItemModal(true);
  };

  const openEditItem = (item) => {
    setEditingItem(item);
    setItemForm(buildItemBaseline(item, groups, items.length));
    setFormError('');
    setItemMode('edit');
    setItemModal(true);
  };

  const saveItemWithPublish = async (publishFlag, e) => {
    if (e?.preventDefault) e.preventDefault();
    setFormError('');

    if (!itemForm.groupId) {
      setFormError('Please create and select a Tier or Partner Category first.');
      setItemMode('edit');
      return;
    }
    if (itemForm.name.trim().length < 2) {
      setFormError('Please enter the organization name.');
      setItemMode('edit');
      return;
    }

    setSaving(true);
    const shouldPublish = typeof publishFlag === 'boolean' ? publishFlag : Boolean(itemForm.isPublished);

    const payload = {
      groupId: itemForm.groupId,
      name: itemForm.name.trim(),
      logo: itemForm.logo || null,
      logoPublicId: itemForm.logo ? itemForm.logoPublicId || null : null,
      url: itemForm.url.trim(),
      placeholder: Boolean(itemForm.placeholder),
      displayOrder: Number(itemForm.displayOrder) || 0,
      isPublished: shouldPublish,
    };

    try {
      if (editingItem) {
        await sponsorsApi.updateItem(editingItem.id, payload);
        setNotice(`"${payload.name}" ${shouldPublish ? 'updated and live on website' : 'saved as hidden draft'}.`);
      } else {
        await sponsorsApi.createItem(payload);
        setNotice(`"${payload.name}" ${shouldPublish ? 'published to website' : 'saved as draft'}.`);
      }
      clearDraft();
      setItemModal(false);
      await loadData();
    } catch (err) {
      setFormError(err.message || 'Could not save sponsor/partner.');
    } finally {
      setSaving(false);
    }
  };

  const openCreateGroup = () => {
    setEditingGroupId(null);
    setGroupForm({ ...EMPTY_GROUP, displayOrder: groups.length });
    setFormError('');
    setGroupModal(true);
  };

  const openEditGroup = (g) => {
    setEditingGroupId(g.id);
    setGroupForm({
      kind: g.kind || 'sponsor',
      name: g.name || '',
      size: g.size || 'md',
      icon: g.icon || '',
      displayOrder: g.displayOrder ?? 0,
    });
    setFormError('');
    setGroupModal(true);
  };

  const handleSaveGroup = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    const payload = {
      kind: groupForm.kind,
      name: groupForm.name.trim(),
      size: groupForm.size,
      icon: groupForm.icon.trim(),
      displayOrder: Number(groupForm.displayOrder) || 0,
    };

    try {
      if (editingGroupId) {
        await sponsorsApi.updateGroup(editingGroupId, payload);
        setNotice('Tier / Category updated successfully.');
      } else {
        await sponsorsApi.createGroup(payload);
        setNotice('Tier / Category created successfully.');
      }
      setGroupModal(false);
      await loadData();
    } catch (err) {
      setFormError(err.message || 'Could not save tier / category.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item) => {
    setError('');
    try {
      await sponsorsApi.updateItem(item.id, { isPublished: !item.isPublished });
      setNotice(`"${item.name}" ${!item.isPublished ? 'is now live on website' : 'moved to Draft (Hidden)'}.`);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to update visibility.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.kind === 'group') {
        await sponsorsApi.removeGroup(deleteTarget.item.id);
        setNotice(`Deleted category "${deleteTarget.item.name}".`);
      } else {
        await sponsorsApi.removeItem(deleteTarget.item.id);
        setNotice(`Deleted "${deleteTarget.item.name}".`);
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

  const filteredItems = items.filter((it) => (groupFilter === 'all' ? true : it.groupId === groupFilter));
  const selectedGroupName = groups.find((g) => g.id === itemForm.groupId)?.name || '';

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <h2 className="adm-page-title">Sponsors &amp; Partners</h2>
          <p className="adm-page-desc">
            Manage current sponsor tiers, previous sponsors, partner categories, and organization logos.
          </p>
        </div>
        {tab === 'items' ? (
          <button type="button" className="adm-btn adm-btn-primary" onClick={openCreateItem}>
            <Plus size={16} aria-hidden="true" />
            Add Sponsor / Partner
          </button>
        ) : (
          <button type="button" className="adm-btn adm-btn-primary" onClick={openCreateGroup}>
            <Plus size={16} aria-hidden="true" />
            Add Tier / Category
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
            aria-selected={tab === 'items'}
            className={`adm-tab ${tab === 'items' ? 'active' : ''}`}
            onClick={() => setTab('items')}
          >
            Sponsors &amp; Partners ({items.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'groups'}
            className={`adm-tab ${tab === 'groups' ? 'active' : ''}`}
            onClick={() => setTab('groups')}
          >
            Tiers &amp; Categories ({groups.length})
          </button>
        </div>

        {tab === 'items' && (
          <select
            className="adm-select"
            style={{ width: 'auto', minWidth: '220px' }}
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            aria-label="Filter by sponsor tier or partner category"
          >
            <option value="all">All Tiers &amp; Categories</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                [{g.kind === 'sponsor' ? 'Sponsor' : 'Partner'}] {g.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <div className="adm-card">Loading sponsors and partners...</div>
      ) : tab === 'items' ? (
        filteredItems.length === 0 ? (
          <div className="adm-card adm-empty">No sponsors or partners in this category yet.</div>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Organization Name</th>
                  <th>Tier / Category</th>
                  <th>Website Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((it) => (
                  <tr key={it.id}>
                    <td>
                      <div className="adm-cell-main">
                        {it.logo ? (
                          <img src={it.logo} alt="" className="adm-thumb" style={{ objectFit: 'contain' }} />
                        ) : (
                          <div className="adm-thumb" style={{ display: 'grid', placeItems: 'center', color: 'var(--muted)' }}>
                            <Handshake size={18} />
                          </div>
                        )}
                        <div>
                          <div style={{ fontWeight: 600 }}>{it.name}</div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                            {it.url || 'No external link'} · Display #{it.displayOrder}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`adm-badge ${it.group?.kind === 'sponsor' ? 'adm-badge-gold' : 'adm-badge-blue'}`}>
                        {it.group?.kind === 'sponsor' ? 'Sponsor' : 'Partner'}: {it.group?.name || '—'}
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
                        {it.isPublished ? 'Live on Site' : 'Draft (Hidden)'}
                      </button>
                    </td>
                    <td>
                      <div className="adm-row-actions">
                        <button
                          type="button"
                          className="adm-btn adm-btn-outline adm-btn-sm"
                          onClick={() => openEditItem(it)}
                        >
                          <Edit2 size={14} aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn--danger-ghost adm-btn-sm"
                          onClick={() => setDeleteTarget({ kind: 'item', item: it })}
                          aria-label={`Delete ${it.name}`}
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
                <th>Category / Tier Name</th>
                <th>Type</th>
                <th>Logo Card Size</th>
                <th>Order</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((g) => (
                <tr key={g.id}>
                  <td style={{ fontWeight: 600 }}>{g.name}</td>
                  <td>
                    <span className={`adm-badge ${g.kind === 'sponsor' ? 'adm-badge-gold' : 'adm-badge-blue'}`}>
                      {g.kind === 'sponsor' ? 'Sponsor Tier' : 'Partner Category'}
                    </span>
                  </td>
                  <td>{g.size}</td>
                  <td>#{g.displayOrder}</td>
                  <td>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-btn adm-btn-outline adm-btn-sm"
                        onClick={() => openEditGroup(g)}
                      >
                        <Edit2 size={14} aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn--danger-ghost adm-btn-sm"
                        onClick={() => setDeleteTarget({ kind: 'group', item: g })}
                        aria-label={`Delete ${g.name}`}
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

      {/* Item Modal */}
      <FormModal
        open={itemModal}
        title={editingItem ? 'Edit Sponsor / Partner' : 'Add Sponsor / Partner'}
        onClose={() => !saving && setItemModal(false)}
        onSubmit={(e) => saveItemWithPublish(undefined, e)}
        saving={saving}
        mode={itemMode}
        onModeChange={setItemMode}
        previewRender={<RecordPreview type="sponsor" data={{ ...itemForm, groupName: selectedGroupName }} />}
        onSaveDraft={() => saveItemWithPublish(false)}
        onPublish={() => saveItemWithPublish(true)}
        isCurrentlyPublished={editingItem ? Boolean(itemForm.isPublished) : undefined}
        autosaveAt={savedAt}
        draftRestored={restored}
        onDiscardDraft={() => {
          clearDraft();
          setItemForm(buildItemBaseline(editingItem, groups, items.length));
        }}
      >
        {formError && (
          <div className="adm-alert adm-alert-error" role="alert">
            <span>{formError}</span>
          </div>
        )}
        <div className="adm-form-grid">
          <div className="adm-section-box adm-field-full">
            <h4 className="adm-section-title">1. Organization &amp; Tier</h4>
            <div className="adm-form-grid">
              <div className="adm-field">
                <label className="adm-label" htmlFor="sp-group">
                  Sponsor Tier / Partner Category *
                </label>
                <select
                  id="sp-group"
                  className="adm-select"
                  value={itemForm.groupId}
                  onChange={(e) => setItemForm({ ...itemForm, groupId: e.target.value })}
                  required
                >
                  <option value="">Select tier or category...</option>
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      [{g.kind === 'sponsor' ? 'Sponsor' : 'Partner'}] {g.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="sp-name">
                  Organization Name *
                </label>
                <input
                  id="sp-name"
                  className="adm-input"
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                  required
                  minLength={2}
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="sp-url">
                  Organization Website Link (optional)
                </label>
                <input
                  id="sp-url"
                  className="adm-input"
                  value={itemForm.url}
                  onChange={(e) => setItemForm({ ...itemForm, url: e.target.value })}
                  placeholder="https://..."
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="sp-order">
                  Display Order (0 shows first)
                </label>
                <input
                  id="sp-order"
                  type="number"
                  min={0}
                  className="adm-input"
                  value={itemForm.displayOrder}
                  onChange={(e) => setItemForm({ ...itemForm, displayOrder: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="adm-section-box adm-field-full">
            <h4 className="adm-section-title">2. Brand Logo</h4>
            <div className="adm-form-grid">
              <div className="adm-field adm-field-full">
                <MediaUploader
                  label="Sponsor / Partner Logo (PNG or SVG works best)"
                  folder={MEDIA_FOLDERS.SPONSORS}
                  url={itemForm.logo}
                  publicId={itemForm.logoPublicId}
                  onChange={({ url, publicId }) =>
                    setItemForm({ ...itemForm, logo: url, logoPublicId: publicId })
                  }
                />
              </div>

              <div className="adm-field adm-field-full">
                <label className="adm-checkbox-row">
                  <input
                    type="checkbox"
                    checked={itemForm.placeholder}
                    onChange={(e) => setItemForm({ ...itemForm, placeholder: e.target.checked })}
                  />
                  Mark as sample/placeholder entry
                </label>
              </div>
            </div>
          </div>
        </div>
      </FormModal>

      {/* Group Modal */}
      <FormModal
        open={groupModal}
        title={editingGroupId ? 'Edit Tier / Category' : 'Add Tier / Category'}
        onClose={() => !saving && setGroupModal(false)}
        onSubmit={handleSaveGroup}
        saving={saving}
        submitLabel={editingGroupId ? 'Save Category Changes' : 'Create Category'}
      >
        {formError && (
          <div className="adm-alert adm-alert-error" role="alert">
            <span>{formError}</span>
          </div>
        )}
        <div className="adm-form-grid">
          <div className="adm-field">
            <label className="adm-label" htmlFor="grp-kind">
              Section Type *
            </label>
            <select
              id="grp-kind"
              className="adm-select"
              value={groupForm.kind}
              onChange={(e) => setGroupForm({ ...groupForm, kind: e.target.value })}
            >
              <option value="sponsor">Sponsor Tier (e.g., Title Sponsor)</option>
              <option value="partner">Partner Category (e.g., Media Partner)</option>
            </select>
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="grp-name">
              Tier / Category Title *
            </label>
            <input
              id="grp-name"
              className="adm-input"
              value={groupForm.name}
              onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
              required
              minLength={2}
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="grp-size">
              Logo Display Size
            </label>
            <select
              id="grp-size"
              className="adm-select"
              value={groupForm.size}
              onChange={(e) => setGroupForm({ ...groupForm, size: e.target.value })}
            >
              <option value="lg">Large Cards</option>
              <option value="md">Medium Cards</option>
              <option value="sm">Small Cards</option>
            </select>
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="grp-icon">
              Category Icon (optional)
            </label>
            <IconSelect
              id="grp-icon"
              value={groupForm.icon}
              allowEmpty
              onChange={(icon) => setGroupForm({ ...groupForm, icon })}
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="grp-order">
              Display Order
            </label>
            <input
              id="grp-order"
              type="number"
              min={0}
              className="adm-input"
              value={groupForm.displayOrder}
              onChange={(e) => setGroupForm({ ...groupForm, displayOrder: e.target.value })}
            />
          </div>
        </div>
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.kind === 'group' ? 'Delete Category Permanently' : 'Delete Organization Permanently'}
        message={
          deleteTarget?.kind === 'group'
            ? `Delete "${deleteTarget?.item?.name}"? All organizations assigned inside this category may also be removed.`
            : `Delete "${deleteTarget?.item?.name}"? To temporarily hide it instead, cancel and switch its status to Draft (Hidden).`
        }
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
