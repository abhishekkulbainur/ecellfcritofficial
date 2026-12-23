import { CalendarDays, Check, ArrowRight, ChevronDown } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { getIcon } from '../components/icons';
import Section from '../components/Section';
import HorizontalSlider from '../components/HorizontalSlider';
import SampleTag from '../components/SampleTag';
import SmartLink from '../components/SmartLink';

export default function JoinUs() {
  const { recruitment: r } = useSiteData();
  return (
    <Section id="join" tone="gold" title="Join the team" subtitle={r.intro}>
      <h3 className="subhead">Open roles</h3>
      <HorizontalSlider variant="card" desktopGrid="grid--roles" label="Open roles">
        {r.roles.map((role) => {
          const Icon = getIcon(role.icon);
          return (
            <article className="card card--pad role-card" key={role.id}>
              <span className="icon-tile"><Icon size={18} aria-hidden="true" /></span>
              <p className="role-card__dept">{role.department} <SampleTag show={role.placeholder} /></p>
              <h4>{role.title}</h4>
              <p>{role.description}</p>
              <ul className="tag-list" aria-label={`Skills for ${role.title}`}>
                {role.skills.slice(0, 3).map((s) => <li key={s} className="chip">{s}</li>)}
              </ul>
            </article>
          );
        })}
      </HorizontalSlider>

      {/* Essential details tucked neatly into accordions on mobile */}
      <div className="join-accordions hide-desktop">
        <details className="accordion">
          <summary>Who can apply <ChevronDown size={16} aria-hidden="true" /></summary>
          <ul className="check-list">
            {r.eligibility.map((e) => <li key={e}><Check size={15} aria-hidden="true" />{e}</li>)}
          </ul>
        </details>
        <details className="accordion">
          <summary>Skills we look for <ChevronDown size={16} aria-hidden="true" /></summary>
          <ul className="check-list">
            {r.skills.map((s) => <li key={s}><Check size={15} aria-hidden="true" />{s}</li>)}
          </ul>
        </details>
        <details className="accordion">
          <summary>How selection works <ChevronDown size={16} aria-hidden="true" /></summary>
          <ol className="steps steps--compact">
            {r.process.map((step, i) => (
              <li key={step.title}>
                <span className="steps__num" aria-hidden="true">{i + 1}</span>
                <h4>{step.title}</h4>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </details>
      </div>

      {/* Expanded view on tablet/desktop */}
      <div className="hide-mobile">
        <div className="grid grid--two join-requirements">
          <div className="card card--pad">
            <h3>Who can apply</h3>
            <ul className="check-list">
              {r.eligibility.map((e) => <li key={e}><Check size={15} aria-hidden="true" />{e}</li>)}
            </ul>
          </div>
          <div className="card card--pad">
            <h3>Skills we look for</h3>
            <ul className="check-list">
              {r.skills.map((s) => <li key={s}><Check size={15} aria-hidden="true" />{s}</li>)}
            </ul>
          </div>
        </div>

        <h3 className="subhead">How selection works</h3>
        <ol className="steps">
          {r.process.map((step, i) => (
            <li key={step.title}>
              <span className="steps__num" aria-hidden="true">{i + 1}</span>
              <h4>{step.title}</h4>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="cta">
        <div className="cta__text">
          <h3>{r.isOpen ? 'Applications are open' : 'Applications are closed'}</h3>
          <p className="cta__meta"><CalendarDays size={15} aria-hidden="true" /> {r.deadline}</p>
        </div>
        <div className="cta__actions">
          {r.isOpen ? (
            <SmartLink className="btn btn--primary btn--lg" href={r.applicationFormUrl}>
              Apply now <ArrowRight size={17} aria-hidden="true" />
            </SmartLink>
          ) : (
            <a className="btn btn--ghost btn--lg" href="#contact">Ask about next round</a>
          )}
        </div>
      </div>
    </Section>
  );
}
