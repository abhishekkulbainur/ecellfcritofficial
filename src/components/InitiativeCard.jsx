import { useCallback, useState } from 'react';
import { Lightbulb, Target, Users } from 'lucide-react';
import { getIcon } from './icons';
import Media from './Media';
import Modal from './Modal';
import SampleTag from './SampleTag';

export default function InitiativeCard({ initiative: i }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const Icon = getIcon(i.icon, Lightbulb);

  return (
    <>
      <article className="card initiative-card">
        <div className="initiative-card__image">
          <Media src={i.image} alt={i.name} label="Initiative image" ratio="16/10" icon={Icon} />
          <span className="initiative-card__icon"><Icon size={20} aria-hidden="true" /></span>
          <SampleTag show={i.placeholder} floating />
        </div>
        <div className="card__body">
          <h3>{i.name}</h3>
          <p>{i.summary}</p>
          <p className="initiative-card__audience"><Users size={16} aria-hidden="true" />{i.audience}</p>
          <button type="button" className="btn btn--text btn--sm" onClick={() => setOpen(true)} aria-haspopup="dialog">
            Learn more about {i.name}
          </button>
        </div>
      </article>

      <Modal open={open} onClose={close} title={i.name}>
        <Media src={i.image} alt={i.name} label="Initiative image" ratio="21/9" icon={Icon} />
        <div className="modal__body">
          <h3>{i.name}</h3>
          <p>{i.description}</p>
          <dl className="detail-list">
            <div><dt><Target size={16} aria-hidden="true" /> Purpose</dt><dd>{i.purpose}</dd></div>
            <div><dt><Users size={16} aria-hidden="true" /> Who it is for</dt><dd>{i.audience}</dd></div>
          </dl>
          {i.highlights?.length > 0 && (
            <ul className="check-list">
              {i.highlights.map((h) => <li key={h}>{h}</li>)}
            </ul>
          )}
          <a className="btn btn--primary" href="#join" onClick={close}>Get involved</a>
        </div>
      </Modal>
    </>
  );
}
