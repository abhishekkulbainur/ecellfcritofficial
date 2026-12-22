import { Building2, ExternalLink } from 'lucide-react';
import Media from './Media';
import SampleTag from './SampleTag';
import SmartLink from './SmartLink';

// size: "lg" | "md" | "sm" changes the logo tile size (see sponsorTiers in ecellData.js)
export default function SponsorCard({ item, size = 'md' }) {
  const content = (
    <>
      <Media src={item.logo} alt={`${item.name} logo`} label="Logo" ratio="3/2" icon={Building2} fit="contain" />
      <span className="sponsor-card__name">
        {item.name} {item.url && <ExternalLink size={14} aria-hidden="true" />}
        <SampleTag show={item.placeholder} />
      </span>
    </>
  );
  return item.url ? (
    <SmartLink href={item.url} className={`sponsor-card sponsor-card--${size}`} aria-label={`${item.name} (opens website)`}>
      {content}
    </SmartLink>
  ) : (
    <div className={`sponsor-card sponsor-card--${size}`}>{content}</div>
  );
}
