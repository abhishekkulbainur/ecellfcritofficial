import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Edit2, Eye, EyeOff, Plus, Trash2, X } from 'lucide-react';
import { eventsApi } from '../../api/adminApi';
import { MEDIA_FOLDERS } from '../../config/media';
import ConfirmDialog from '../components/ConfirmDialog';
import FormModal from '../components/FormModal';
import MediaUploader from '../components/MediaUploader';
import RecordPreview from '../components/RecordPreview';
import useFormDraft from '../hooks/useFormDraft';

const EMPTY_FORM = {
  status: 'upcoming',
  title: '',
  category: '',
  date: '',
  time: '',
  venue: '',
  speakers: [],
  description: '',
  detailsText: '',
  poster: null,
  posterPublicId: null,
  registerUrl: '',
  placeholder: false,
  displayOrder: 0,
  isPublished: true,
};

const toDateInput = (val) => (val ? String(val).slice(0, 10) : '');

const buildBaseline = (ev, count) =>
  ev
    ? {
        status: ev.status || 'upcoming',
        title: ev.title || '',
        category: ev.category || '',
        date: toDateInput(ev.date),
        time: ev.time || '',
        venue: ev.venue || '',
        speakers: Array.isArray(ev.speakers) ? ev.speakers.map((s) => ({ name: s.name || '', role: s.role || '' })) : [],
        description: ev.description || '',
        detailsText: Array.isArray(ev.details) ? ev.details.join('\n\n') : '',
        poster: ev.poster || null,
        posterPublicId: ev.posterPublicId || null,
        registerUrl: ev.registerUrl || '',
        placeholder: Boolean(ev.placeholder),
        displayOrder: ev.displayOrder ?? 0,
        isPublished: Boolean(ev.isPublished),
      }
    : { ...EMPTY_FORM, displayOrder: count };

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState('all');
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
    'event',
    editingRecord ? editingRecord.id : 'new',
    form,
    setForm,
    modalOpen
  );

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await eventsApi.list();
      setEvents(res.events || []);
    } catch (err) {
      setError(err.message || 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const openCreate = () => {
    setEditingRecord(null);
    setForm(buildBaseline(null, events.length));
    setFormError('');
    setModalMode('edit');
    setModalOpen(true);
  };

  const openEdit = (ev) => {
    setEditingRecord(ev);
    setForm(buildBaseline(ev, events.length));
    setFormError('');
    setModalMode('edit');
    setModalOpen(true);
  };

  const saveWithPublish = async (publishFlag, e) => {
    if (e?.preventDefault) e.preventDefault();
    setFormError('');

    if (form.title.trim().length < 2 || !form.category.trim() || !form.date || !form.time.trim() || !form.venue.trim() || form.description.trim().length < 4) {
      setFormError('Please fill in all required event details (Title, Category, Date, Time, Venue, and Summary).');
      setModalMode('edit');
      return;
    }

    setSaving(true);
    const shouldPublish = typeof publishFlag === 'boolean' ? publishFlag : Boolean(form.isPublished);

    const payload = {
      status: form.status,
      title: form.title.trim(),
      category: form.category.trim(),
      date: form.date,
      time: form.time.trim(),
      venue: form.venue.trim(),
      speakers: form.speakers
        .map((s) => ({ name: s.name.trim(), role: s.role.trim() }))
        .filter((s) => s.name.length > 0),
      description: form.description.trim(),
      details: form.detailsText
        .split(/\n{2,}|\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
      poster: form.poster || null,
      posterPublicId: form.poster ? form.posterPublicId || null : null,
      registerUrl: form.registerUrl.trim(),
      placeholder: Boolean(form.placeholder),
      displayOrder: Number(form.displayOrder) || 0,
      isPublished: shouldPublish,
    };

    try {
      if (editingRecord) {
        await eventsApi.update(editingRecord.id, payload);
        setNotice(`"${payload.title}" ${shouldPublish ? 'updated and live on website' : 'saved as hidden draft'}.`);
      } else {
        await eventsApi.create(payload);
        setNotice(`"${payload.title}" ${shouldPublish ? 'published to website' : 'saved as draft'}.`);
      }
      clearDraft();
      setModalOpen(false);
      await loadEvents();
    } catch (err) {
      setFormError(err.message || 'Could not save event.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (ev) => {
    setError('');
    try {
      await eventsApi.update(ev.id, { isPublished: !ev.isPublished });
      setNotice(`Event "${ev.title}" ${!ev.isPublished ? 'is now live on website' : 'moved to Draft (Hidden)'}.`);
      await loadEvents();
    } catch (err) {
      setError(err.message || 'Failed to update visibility.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await eventsApi.remove(deleteTarget.id);
      setNotice(`Deleted event "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await loadEvents();
    } catch (err) {
      setError(err.message || 'Failed to delete event.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const addSpeaker = () => {
    setForm((prev) => ({ ...prev, speakers: [...prev.speakers, { name: '', role: '' }] }));
  };

  const updateSpeaker = (index, key, value) => {
    setForm((prev) => ({
      ...prev,
      speakers: prev.speakers.map((s, idx) => (idx === index ? { ...s, [key]: value } : s)),
    }));
  };

  const removeSpeaker = (index) => {
    setForm((prev) => ({
      ...prev,
      speakers: prev.speakers.filter((_, idx) => idx !== index),
    }));
  };

  const visibleEvents = events.filter((ev) => (filter === 'all' ? true : ev.status === filter));

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <h2 className="adm-page-title">Events &amp; Workshops</h2>
          <p className="adm-page-desc">
            Add or update upcoming events and past highlights. You can save entries privately as drafts or publish them immediately.
          </p>
        </div>
        <button type="button" className="adm-btn adm-btn-primary" onClick={openCreate}>
          <Plus size={16} aria-hidden="true" />
          Add New Event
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
        <div className="adm-tabs" role="tablist" aria-label="Filter events by schedule">
          {['all', 'upcoming', 'past'].map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={filter === tab}
              className={`adm-tab ${filter === tab ? 'active' : ''}`}
              onClick={() => setFilter(tab)}
            >
              {tab === 'all'
                ? `All Events (${events.length})`
                : `${tab[0].toUpperCase() + tab.slice(1)} (${events.filter((e) => e.status === tab).length})`}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="adm-card">Loading events...</div>
      ) : visibleEvents.length === 0 ? (
        <div className="adm-card adm-empty">
          <CalendarDays size={28} style={{ marginBottom: '0.5rem', opacity: 0.6 }} />
          <div>No events match this filter yet. Click &ldquo;Add New Event&rdquo; to create one.</div>
        </div>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Schedule Type</th>
                <th>Date &amp; Venue</th>
                <th>Website Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleEvents.map((ev) => (
                <tr key={ev.id}>
                  <td>
                    <div className="adm-cell-main">
                      {ev.poster ? (
                        <img src={ev.poster} alt="" className="adm-thumb" />
                      ) : (
                        <div className="adm-thumb" style={{ display: 'grid', placeItems: 'center', color: 'var(--muted)' }}>
                          <CalendarDays size={18} />
                        </div>
                      )}
                      <div>
                        <div style={{ fontWeight: 600 }}>{ev.title}</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                          {ev.category} · Display #{ev.displayOrder}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`adm-badge ${ev.status === 'upcoming' ? 'adm-badge-gold' : 'adm-badge-blue'}`}>
                      {ev.status === 'upcoming' ? 'Upcoming' : 'Past Event'}
                    </span>
                  </td>
                  <td>
                    <div>{toDateInput(ev.date)} · {ev.time}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{ev.venue}</div>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`adm-badge ${ev.isPublished ? 'adm-badge-green' : 'adm-badge-muted'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                      onClick={() => togglePublish(ev)}
                      title={ev.isPublished ? 'Click to hide from website' : 'Click to publish on website'}
                    >
                      {ev.isPublished ? <Eye size={13} /> : <EyeOff size={13} />}
                      {ev.isPublished ? 'Live on Site' : 'Draft (Hidden)'}
                    </button>
                  </td>
                  <td>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-btn adm-btn-outline adm-btn-sm"
                        onClick={() => openEdit(ev)}
                      >
                        <Edit2 size={14} aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn--danger-ghost adm-btn-sm"
                        onClick={() => setDeleteTarget(ev)}
                        aria-label={`Delete ${ev.title}`}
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
        title={editingRecord ? 'Edit Event' : 'Add New Event'}
        onClose={() => !saving && setModalOpen(false)}
        onSubmit={(e) => saveWithPublish(undefined, e)}
        saving={saving}
        mode={modalMode}
        onModeChange={setModalMode}
        previewRender={<RecordPreview type="event" data={form} />}
        onSaveDraft={() => saveWithPublish(false)}
        onPublish={() => saveWithPublish(true)}
        isCurrentlyPublished={editingRecord ? Boolean(form.isPublished) : undefined}
        autosaveAt={savedAt}
        draftRestored={restored}
        onDiscardDraft={() => {
          clearDraft();
          setForm(buildBaseline(editingRecord, events.length));
        }}
      >
        {formError && (
          <div className="adm-alert adm-alert-error" role="alert">
            <span>{formError}</span>
          </div>
        )}

        <div className="adm-form-grid">
          <div className="adm-section-box adm-field-full">
            <h4 className="adm-section-title">1. Event Basics</h4>
            <div className="adm-form-grid">
              <div className="adm-field adm-field-full">
                <label className="adm-label" htmlFor="ev-title">
                  Event Name / Title *
                </label>
                <input
                  id="ev-title"
                  className="adm-input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., E-Summit 2026"
                  required
                  minLength={2}
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="ev-status">
                  Event Schedule Section *
                </label>
                <select
                  id="ev-status"
                  className="adm-select"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="upcoming">Upcoming Events</option>
                  <option value="past">Past Events</option>
                </select>
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="ev-cat">
                  Event Category *
                </label>
                <input
                  id="ev-cat"
                  className="adm-input"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="e.g., Flagship Summit, Workshop, Competition"
                  required
                  minLength={2}
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="ev-date">
                  Event Date *
                </label>
                <input
                  id="ev-date"
                  type="date"
                  className="adm-input"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="ev-time">
                  Event Timing *
                </label>
                <input
                  id="ev-time"
                  className="adm-input"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                  placeholder="10:00 AM - 05:00 PM"
                  required
                />
              </div>

              <div className="adm-field adm-field-full">
                <label className="adm-label" htmlFor="ev-venue">
                  Venue / Location *
                </label>
                <input
                  id="ev-venue"
                  className="adm-input"
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  placeholder="FCRIT Auditorium, Vashi"
                  required
                />
              </div>
            </div>
          </div>

          <div className="adm-section-box adm-field-full">
            <h4 className="adm-section-title">2. Description &amp; Speakers</h4>
            <div className="adm-form-grid">
              <div className="adm-field adm-field-full">
                <label className="adm-label" htmlFor="ev-desc">
                  Short Summary (shown on event card) *
                </label>
                <textarea
                  id="ev-desc"
                  className="adm-textarea"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Write 1–2 sentences describing what attendees will experience."
                  required
                  minLength={4}
                />
              </div>

              <div className="adm-field adm-field-full">
                <label className="adm-label" htmlFor="ev-details">
                  Full Event Highlights / Agenda (optional, one point per line)
                </label>
                <textarea
                  id="ev-details"
                  className="adm-textarea"
                  value={form.detailsText}
                  onChange={(e) => setForm({ ...form, detailsText: e.target.value })}
                  placeholder="Add agenda notes or key takeaways, each on a new line"
                />
              </div>

              <div className="adm-field adm-field-full">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span className="adm-label">Guest Speakers (optional)</span>
                  <button type="button" className="adm-btn adm-btn-outline adm-btn-sm" onClick={addSpeaker}>
                    <Plus size={14} aria-hidden="true" />
                    Add Speaker
                  </button>
                </div>
                {form.speakers.length > 0 && (
                  <div className="adm-sublist-box">
                    {form.speakers.map((sp, idx) => (
                      <div key={idx} className="adm-sublist-row">
                        <input
                          className="adm-input"
                          placeholder="Speaker name"
                          value={sp.name}
                          onChange={(e) => updateSpeaker(idx, 'name', e.target.value)}
                        />
                        <input
                          className="adm-input"
                          placeholder="Designation / Company"
                          value={sp.role}
                          onChange={(e) => updateSpeaker(idx, 'role', e.target.value)}
                        />
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => removeSpeaker(idx)}
                          aria-label="Remove speaker"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="adm-section-box adm-field-full">
            <h4 className="adm-section-title">3. Poster, Registration Link &amp; Display Order</h4>
            <div className="adm-form-grid">
              <div className="adm-field adm-field-full">
                <MediaUploader
                  label="Event Poster Image"
                  folder={MEDIA_FOLDERS.EVENTS}
                  url={form.poster}
                  publicId={form.posterPublicId}
                  onChange={({ url, publicId }) => setForm({ ...form, poster: url, posterPublicId: publicId })}
                />
              </div>

              <div className="adm-field adm-field-full">
                <label className="adm-label" htmlFor="ev-reg">
                  Registration Link (optional)
                </label>
                <input
                  id="ev-reg"
                  className="adm-input"
                  value={form.registerUrl}
                  onChange={(e) => setForm({ ...form, registerUrl: e.target.value })}
                  placeholder="https://unstop.com/... or Google Form link"
                />
              </div>

              <div className="adm-field">
                <label className="adm-label" htmlFor="ev-order">
                  Display Order (0 shows first)
                </label>
                <input
                  id="ev-order"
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
        title="Delete Event Permanently"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? If you only want to hide it from the website temporarily, cancel and switch its status to Draft (Hidden) instead.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
