import { useCallback, useState } from 'react';
import { Calendar, Clock, MapPin, Mic } from 'lucide-react';
import { dateParts, formatDate } from '../utils';
import Media from './Media';
import Modal from './Modal';
import SampleTag from './SampleTag';
import SmartLink from './SmartLink';

// variant: "upcoming" (highlighted, has Register) or "past" (muted, has See photos)
export default function EventCard({ event: e, variant = 'upcoming' }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const past = variant === 'past';
  const d = dateParts(e.date);
  const lead = e.speakers?.[0];

  return (
    <>
      <article className={`card event-card event-card--${variant}`}>
        <div className="event-card__poster">
          <Media src={e.poster} alt={`Poster for ${e.title}`} label="Event poster" ratio="4/3" icon={Calendar} />
          <div className="date-badge">
            <strong>{d.day}</strong>
            <span>{d.month} {d.year}</span>
          </div>
          <SampleTag show={e.placeholder} floating />
        </div>
        <div className="card__body">
          <span className="chip">{past ? `Completed, ${e.category}` : e.category}</span>
          <h3>{e.title}</h3>
          <p className="event-card__desc">{e.description}</p>
          <ul className="meta-list">
            <li><Clock size={16} aria-hidden="true" />{e.time}</li>
            <li><MapPin size={16} aria-hidden="true" />{e.venue}</li>
            {lead && <li><Mic size={16} aria-hidden="true" />{lead.name}{e.speakers.length > 1 ? ` and ${e.speakers.length - 1} more` : ''}</li>}
          </ul>
          <div className="card-actions">
            {!past && <SmartLink className="btn btn--primary btn--sm" href={e.registerUrl}>Register</SmartLink>}
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setOpen(true)} aria-haspopup="dialog">
              Event details
            </button>
            {past && <a className="btn btn--text btn--sm" href="#gallery">See photos</a>}
          </div>
        </div>
      </article>

      <Modal open={open} onClose={close} title={e.title}>
        <Media src={e.poster} alt={`Poster for ${e.title}`} label="Event poster" ratio="21/9" icon={Calendar} />
        <div className="modal__body">
          <span className="chip">{past ? 'Completed' : 'Upcoming'}, {e.category}</span>
          <h3>{e.title}</h3>
          <dl className="detail-list">
            <div><dt><Calendar size={16} aria-hidden="true" /> Date</dt><dd>{formatDate(e.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</dd></div>
            <div><dt><Clock size={16} aria-hidden="true" /> Time</dt><dd>{e.time}</dd></div>
            <div><dt><MapPin size={16} aria-hidden="true" /> Venue</dt><dd>{e.venue}</dd></div>
            {e.speakers?.length > 0 && (
              <div>
                <dt><Mic size={16} aria-hidden="true" /> {e.speakers.length > 1 ? 'Speakers' : 'Speaker'}</dt>
                <dd>{e.speakers.map((s, idx) => <span key={idx} className="block">{s.name}, {s.role}</span>)}</dd>
              </div>
            )}
          </dl>
          {e.details?.map((para, idx) => <p key={idx}>{para}</p>)}
          {past
            ? <a className="btn btn--ghost" href="#gallery" onClick={close}>See photos</a>
            : <SmartLink className="btn btn--primary" href={e.registerUrl} onClick={close}>Register for this event</SmartLink>}
        </div>
      </Modal>
    </>
  );
}
