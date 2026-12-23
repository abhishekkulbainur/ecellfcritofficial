import { useCallback, useEffect, useState } from 'react';
import { Eye, Mail, Trash2 } from 'lucide-react';
import { enquiriesApi } from '../../api/adminApi';
import ConfirmDialog from '../components/ConfirmDialog';
import FormModal from '../components/FormModal';

const STATUS_META = {
  new: { label: 'Waiting for Reply', badge: 'adm-badge-gold' },
  in_progress: { label: 'In Progress', badge: 'adm-badge-blue' },
  resolved: { label: 'Resolved', badge: 'adm-badge-green' },
  archived: { label: 'Archived', badge: 'adm-badge-muted' },
};

const formatDateTime = (val) => {
  if (!val) return '—';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
};

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [selected, setSelected] = useState(null);
  const [editStatus, setEditStatus] = useState('new');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await enquiriesApi.list({
        ...(statusFilter ? { status: statusFilter } : {}),
        page,
        limit: 25,
      });
      setEnquiries(res.enquiries || []);
      setPagination(res.pagination || { page: 1, limit: 25, total: 0, totalPages: 1 });
    } catch (err) {
      if (err.status === 403) {
        setError('Your role does not have permission to view contact enquiries (Admin or Super Admin required).');
      } else {
        setError(err.message || 'Failed to load contact enquiries.');
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  const openDetails = (enq) => {
    setSelected(enq);
    setEditStatus(enq.status || 'new');
    setEditNotes(enq.adminNotes || '');
    setModalError('');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setModalError('');
    setSaving(true);
    try {
      await enquiriesApi.update(selected.id, {
        status: editStatus,
        adminNotes: editNotes.trim(),
      });
      setNotice(`Updated enquiry from ${selected.name}.`);
      setSelected(null);
      await loadEnquiries();
    } catch (err) {
      setModalError(err.message || 'Failed to update enquiry.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (enq, nextStatus) => {
    setError('');
    try {
      await enquiriesApi.update(enq.id, { status: nextStatus });
      setNotice(`Marked enquiry from ${enq.name} as ${STATUS_META[nextStatus]?.label || nextStatus}.`);
      await loadEnquiries();
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await enquiriesApi.remove(deleteTarget.id);
      setNotice(`Deleted enquiry from ${deleteTarget.name}.`);
      setDeleteTarget(null);
      await loadEnquiries();
    } catch (err) {
      setError(err.message || 'Failed to delete enquiry.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <h2 className="adm-page-title">Contact Messages</h2>
          <p className="adm-page-desc">
            Read questions sent through the Contact Us form, mark messages as resolved, and save internal faculty notes.
          </p>
        </div>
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
        <div className="adm-tabs" role="tablist" aria-label="Filter messages by reply status">
          {[
            { value: '', label: 'All Messages' },
            { value: 'new', label: 'Waiting for Reply' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'resolved', label: 'Resolved' },
            { value: 'archived', label: 'Archived' },
          ].map((tab) => (
            <button
              key={tab.value || 'all'}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.value}
              className={`adm-tab ${statusFilter === tab.value ? 'active' : ''}`}
              onClick={() => {
                setStatusFilter(tab.value);
                setPage(1);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="adm-help">Total Messages: {pagination.total || 0}</span>
      </div>

      {loading ? (
        <div className="adm-card">Loading contact messages...</div>
      ) : enquiries.length === 0 ? (
        <div className="adm-card adm-empty">
          <Mail size={28} style={{ marginBottom: '0.5rem', opacity: 0.6 }} />
          <div>No messages match this status filter.</div>
        </div>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>From</th>
                <th>Subject &amp; Message</th>
                <th>Received On</th>
                <th>Reply Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((enq) => {
                const meta = STATUS_META[enq.status] || STATUS_META.new;
                return (
                  <tr key={enq.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{enq.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{enq.email}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{enq.subject}</div>
                      <div
                        style={{
                          fontSize: '0.8rem',
                          color: 'var(--muted)',
                          maxWidth: '340px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {enq.message}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                      {formatDateTime(enq.createdAt)}
                    </td>
                    <td>
                      <select
                        className="adm-select"
                        style={{ width: 'auto', padding: '0.28rem 0.5rem', fontSize: '0.8rem' }}
                        value={enq.status}
                        aria-label={`Change status for ${enq.name}`}
                        onChange={(e) => handleQuickStatus(enq, e.target.value)}
                      >
                        {Object.entries(STATUS_META).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                      <span className={`adm-badge ${meta.badge}`} style={{ marginLeft: '0.4rem' }}>
                        {meta.label}
                      </span>
                    </td>
                    <td>
                      <div className="adm-row-actions">
                        <button
                          type="button"
                          className="adm-btn adm-btn-outline adm-btn-sm"
                          onClick={() => openDetails(enq)}
                        >
                          <Eye size={14} aria-hidden="true" />
                          Read &amp; Reply Notes
                        </button>
                        <button
                          type="button"
                          className="adm-btn adm-btn--danger-ghost adm-btn-sm"
                          onClick={() => setDeleteTarget(enq)}
                          aria-label={`Delete enquiry from ${enq.name}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
          <button
            type="button"
            className="adm-btn adm-btn-outline adm-btn-sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </button>
          <span className="adm-help" style={{ alignSelf: 'center' }}>
            Page {page} of {pagination.totalPages}
          </span>
          <button
            type="button"
            className="adm-btn adm-btn-outline adm-btn-sm"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}

      <FormModal
        open={Boolean(selected)}
        title={selected ? `Message from ${selected.name}` : 'Message Details'}
        onClose={() => !saving && setSelected(null)}
        onSubmit={handleUpdate}
        saving={saving}
        submitLabel="Save Follow-up Update"
      >
        {selected && (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {modalError && (
              <div className="adm-alert adm-alert-error" role="alert">
                <span>{modalError}</span>
              </div>
            )}

            <div className="adm-sublist-box">
              <div>
                <strong>Sender:</strong> {selected.name} ({selected.email})
              </div>
              <div>
                <strong>Subject:</strong> {selected.subject}
              </div>
              <div>
                <strong>Received:</strong> {formatDateTime(selected.createdAt)}
              </div>
              {selected.resolvedBy && (
                <div>
                  <strong>Last Updated By:</strong> {selected.resolvedBy.name || selected.resolvedBy.email}
                </div>
              )}
              <div style={{ marginTop: '0.45rem', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                {selected.message}
              </div>
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="enq-status">
                Reply Status
              </label>
              <select
                id="enq-status"
                className="adm-select"
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
              >
                {Object.entries(STATUS_META).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="enq-notes">
                Internal Faculty / Committee Notes
              </label>
              <textarea
                id="enq-notes"
                className="adm-textarea"
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Write follow-up remarks here (only visible to signed-in admins)..."
              />
            </div>
          </div>
        )}
      </FormModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Message Permanently"
        message={`Delete message from "${deleteTarget?.name}" (${deleteTarget?.email})? This cannot be undone.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
