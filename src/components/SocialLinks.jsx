import { useSiteData } from '../context/SiteDataContext';
import SocialIcon from './SocialIcon';

// variant "icons": round icon buttons (footer, contact). variant "pills": icon + name (home).
export default function SocialLinks({ variant = 'icons' }) {
  const { socials } = useSiteData();
  return (
    <ul className={`social-links social-links--${variant}`}>
      {socials.filter((s) => s.url).map((s) => (
        <li key={s.platform}>
          <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={variant === 'icons' ? s.label : undefined}>
            <SocialIcon platform={s.platform} />
            {variant === 'pills' && <span>{s.label}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
