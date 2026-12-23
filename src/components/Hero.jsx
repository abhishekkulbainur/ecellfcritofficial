import { ArrowRight, CalendarDays, Clock, MapPin } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { dateParts } from '../utils';
import AmbientBackground from './AmbientBackground';
import SmartLink from './SmartLink';
import SampleTag from './SampleTag';

// Clean, airy Hero with theme-adaptive artwork + calm constellation animation.
export default function Hero() {
  const { hero, events, brand } = useSiteData();
  const next = events.find((e) => e.status === 'upcoming');
  const d = next && dateParts(next.date);

  return (
    <div className="hero">
      <div className="hero__backdrop" aria-hidden="true">
        <img src="/images/hero-light.jpg" alt="" className="hero__bg-img hero__bg-img--light" decoding="async" />
        <img src="/images/hero-dark.jpg" alt="" className="hero__bg-img hero__bg-img--dark" decoding="async" />
        <div className="hero__scrim" />
        <div className="hero__mesh" />
        <div className="hero__glow hero__glow--one" />
        <div className="hero__glow hero__glow--two" />
        <AmbientBackground density="hero" />
      </div>

      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="hero__org">
            <span className="pulse-dot" aria-hidden="true" />
            <span>{brand.fullName}</span>
          </p>
          <h1>{hero.headline}</h1>
          <p className="hero__lead">{hero.introduction}</p>
          <div className="hero__actions">
            <a className="btn btn--primary btn--lg" href={`#${hero.primaryCta.target}`}>
              {hero.primaryCta.label} <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a className="btn btn--ghost btn--lg" href={`#${hero.secondaryCta.target}`}>
              {hero.secondaryCta.label}
            </a>
          </div>
        </div>

        <aside className="ticket" aria-label="Next event">
          <span className="ticket__seal" aria-hidden="true">₹</span>
          {next ? (
            <>
              <div className="ticket__top">
                <p className="ticket__label">
                  <span>Next event</span>
                  <SampleTag show={next.placeholder} />
                </p>
                <h2>{next.title}</h2>
                <p className="ticket__desc hide-mobile">{next.description}</p>
              </div>
              <div className="ticket__tear" aria-hidden="true" />
              <div className="ticket__bottom">
                <div className="ticket__date">
                  <strong>{d.day}</strong>
                  <span>{d.month}</span>
                </div>
                <ul className="meta-list">
                  <li><Clock size={14} aria-hidden="true" />{next.time}</li>
                  <li><MapPin size={14} aria-hidden="true" />{next.venue}</li>
                </ul>
              </div>
              <div className="ticket__actions">
                <SmartLink className="btn btn--primary btn--sm" href={next.registerUrl}>Register</SmartLink>
                <a className="btn btn--text btn--sm" href="#events">All events <ArrowRight size={14} aria-hidden="true" /></a>
              </div>
            </>
          ) : (
            <div className="ticket__top">
              <CalendarDays size={26} aria-hidden="true" />
              <h2>New events coming soon</h2>
              <p className="ticket__desc">Follow us to hear first.</p>
              <a className="btn btn--primary btn--sm" href="#contact">Contact us</a>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
