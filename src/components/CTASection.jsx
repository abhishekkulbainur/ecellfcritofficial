import { ArrowRight } from 'lucide-react';
import SmartLink from './SmartLink';

// Reusable call-to-action band. Pass `primary` and optional `secondary` as { label, href }.
export default function CTASection({ title, text, primary, secondary }) {
  return (
    <div className="cta">
      <div className="cta__text">
        <h3>{title}</h3>
        {text && <p>{text}</p>}
      </div>
      <div className="cta__actions">
        {primary && (
          <SmartLink className="btn btn--primary" href={primary.href} fallback="#contact">
            {primary.label} <ArrowRight size={18} aria-hidden="true" />
          </SmartLink>
        )}
        {secondary && (
          <SmartLink className="btn btn--ghost" href={secondary.href} fallback="#contact">
            {secondary.label}
          </SmartLink>
        )}
      </div>
    </div>
  );
}
