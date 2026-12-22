import { Eye, Flag, ExternalLink, Landmark, Check, ChevronDown } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { getIcon } from '../components/icons';
import Section from '../components/Section';
import HorizontalSlider from '../components/HorizontalSlider';
import SampleTag from '../components/SampleTag';

export default function About() {
  const { about, brand } = useSiteData();
  return (
    <Section
      id="about"
      tone="raised"
      title="About us"
      subtitle={`How ${brand.shortName} started and what we stand for.`}
    >
      {/* Story + compact pill (mobile) / refined Established card (desktop) */}
      <div className="about-story">
        <div className="about-story__text">
          <span className="est-pill hide-desktop">Est. {about.foundedYear} <SampleTag show /></span>
          {about.story.map((p, i) => (
            <p key={i} className={i > 0 ? 'hide-mobile' : ''}>{p}</p>
          ))}
        </div>
        <aside className="est-card hide-mobile" aria-label="Established year">
          <span className="est-card__seal" aria-hidden="true">₹</span>
          <p className="est-card__label">Established</p>
          <p className="est-card__value">{about.foundedYear} <SampleTag show /></p>
          <p className="est-card__note">{brand.fullName}, {brand.collegeName}</p>
        </aside>
      </div>

      {/* Vision and mission (slides on mobile, crisp 2-col on desktop) */}
      <HorizontalSlider variant="compact" desktopGrid="grid--two" staticDesktop label="Vision and mission">
        <article className="card card--pad vm-card">
          <span className="icon-tile"><Eye size={18} aria-hidden="true" /></span>
          <h3>Vision</h3>
          <p>{about.vision}</p>
        </article>
        <article className="card card--pad vm-card">
          <span className="icon-tile"><Flag size={18} aria-hidden="true" /></span>
          <h3>Mission</h3>
          <p>{about.mission}</p>
        </article>
      </HorizontalSlider>

      {/* Objectives (horizontal slide on mobile) */}
      <h3 className="subhead">Objectives</h3>
      <HorizontalSlider variant="compact" desktopGrid="grid--objectives" label="Objectives">
        {about.objectives.map((o) => {
          const Icon = getIcon(o.icon);
          return (
            <article className="objective" key={o.title}>
              <Icon size={20} aria-hidden="true" />
              <h4>{o.title}</h4>
              <p>{o.text}</p>
            </article>
          );
        })}
      </HorizontalSlider>

      {/* College connection (secondary points tucked neatly in details on mobile) */}
      <div className="college-panel">
        <div>
          <span className="icon-tile"><Landmark size={18} aria-hidden="true" /></span>
          <h3>Our place in {about.college.name}</h3>
          <p>{about.college.description}</p>
          {about.college.websiteUrl && (
            <a className="btn btn--ghost btn--sm" href={about.college.websiteUrl} target="_blank" rel="noopener noreferrer">
              College website <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
        </div>
        <details className="accordion hide-desktop">
          <summary>Institutional support <ChevronDown size={16} aria-hidden="true" /></summary>
          <ul className="check-list">
            {about.college.points.map((p) => <li key={p}><Check size={15} aria-hidden="true" />{p}</li>)}
          </ul>
        </details>
        <ul className="check-list hide-mobile">
          {about.college.points.map((p) => <li key={p}><Check size={15} aria-hidden="true" />{p}</li>)}
        </ul>
      </div>
    </Section>
  );
}
