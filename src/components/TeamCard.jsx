import { Mail, Phone, User } from 'lucide-react';
import Media from './Media';
import SampleTag from './SampleTag';
import SocialIcon from './SocialIcon';

// variant: "default" (portrait card) or "featured" (wide card with contact details)
export default function TeamCard({ person: p, variant = 'default' }) {
  if (!p) return null;
  return (
    <article className={`team-card team-card--${variant}`}>
      <div className="team-card__photo">
        <Media src={p.photo} alt={`Photo of ${p.name}`} label="Photo" ratio={variant === 'featured' ? '4/5' : '1/1'} icon={User} iconSize={34} fit="cover" />
        <SampleTag show={p.placeholder} floating />
      </div>
      <div className="team-card__body">
        <h3>{p.name}</h3>
        <p className="team-card__role">{p.designation}{p.department ? `, ${p.department}` : ''}</p>
        {p.bio && <p className="team-card__bio">{p.bio}</p>}
        <div className="team-card__links">
          {p.linkedin && (
            <a href={p.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} on LinkedIn`}>
              <SocialIcon platform="linkedin" size={16} /> LinkedIn
            </a>
          )}
          {p.email && <a href={`mailto:${p.email}`}><Mail size={16} aria-hidden="true" /> Email</a>}
          {p.phone && <a href={`tel:${p.phone.replace(/\s/g, '')}`}><Phone size={16} aria-hidden="true" /> Call</a>}
        </div>
      </div>
    </article>
  );
}
