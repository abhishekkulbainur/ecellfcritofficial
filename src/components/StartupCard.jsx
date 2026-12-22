import { Award, Building2, Globe } from 'lucide-react';
import Media from './Media';
import SampleTag from './SampleTag';
import SocialIcon from './SocialIcon';

export default function StartupCard({ startup: s }) {
  const socialEntries = Object.entries(s.socials || {}).filter(([, url]) => url);
  return (
    <article className="card startup-card">
      <div className="startup-card__top">
        <div className="startup-card__logo">
          <Media src={s.logo} alt={`${s.name} logo`} label="Logo" ratio="1/1" icon={Building2} iconSize={20} fit="contain" />
        </div>
        <div className="startup-card__identity">
          <div className="startup-card__head">
            <h3>{s.name}</h3>
            <SampleTag show={s.placeholder} />
          </div>
          <div className="startup-card__tags">
            <span className="chip chip--accent">{s.domain}</span>
            <span className="chip chip--status">{s.status}</span>
          </div>
        </div>
      </div>

      <div className="startup-card__main">
        <p>{s.description}</p>
        <p className="startup-card__founders">
          {s.founders.length > 1 ? 'Founders' : 'Founder'}: {s.founders.join(', ')}
        </p>
        {s.achievement && <p className="startup-card__award"><Award size={15} aria-hidden="true" /><span>{s.achievement}</span></p>}
        {(s.website || socialEntries.length > 0) && (
          <div className="startup-card__links">
            {s.website && (
              <a href={s.website} target="_blank" rel="noopener noreferrer"><Globe size={15} aria-hidden="true" /> Website</a>
            )}
            {socialEntries.map(([platform, url]) => (
              <a key={platform} href={url} target="_blank" rel="noopener noreferrer" aria-label={`${s.name} on ${platform}`}>
                <SocialIcon platform={platform} size={15} />
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
