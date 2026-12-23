import { ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { getIcon } from '../components/icons';
import Hero from '../components/Hero';
import RupeeTicker from '../components/RupeeTicker';
import StatCounter from '../components/StatCounter';
import SampleTag from '../components/SampleTag';
import SectionHeading from '../components/SectionHeading';
import HorizontalSlider from '../components/HorizontalSlider';
import InitiativeCard from '../components/InitiativeCard';

export default function Home() {
  const { stats, intro, initiatives } = useSiteData();
  const featured = initiatives.filter((i) => i.featured);

  return (
    <section id="home" aria-label="Home">
      <Hero />
      <RupeeTicker />

      {/* Impact statistics */}
      <div className="container stats-wrap">
        <dl className="stats">
          {stats.map((s) => (
            <div className="stat" key={s.id}>
              <dt>{s.label} <SampleTag show={s.placeholder} /></dt>
              <dd><StatCounter value={s.value} suffix={s.suffix} /></dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Essential intro */}
      <div className="section section--raised">
        <div className="container intro">
          <h2 className="h2">{intro.title}</h2>
          <div>
            <p className="lead">{intro.text}</p>
            <ul className="intro__points">
              {intro.points.map((p) => {
                const Icon = getIcon(p.icon);
                return (
                  <li key={p.title}>
                    <span className="icon-tile"><Icon size={18} aria-hidden="true" /></span>
                    <div><h3>{p.title}</h3><p>{p.text}</p></div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* Featured initiatives (auto-sliding horizontal showcase) */}
      <div className="section section--emerald">
        <div className="container">
          <SectionHeading
            id="home-initiatives"
            title="Featured initiatives"
            subtitle="Programmes running through the year."
          />
          {featured.length > 0 ? (
            <HorizontalSlider variant="card" desktopGrid="grid--cards" label="Featured initiatives">
              {featured.map((i) => <InitiativeCard key={i.id} initiative={i} />)}
            </HorizontalSlider>
          ) : (
            <p className="empty">Featured initiatives will appear here soon.</p>
          )}
          <p className="more-link"><a className="btn btn--text" href="#initiatives">See all initiatives <ArrowRight size={16} aria-hidden="true" /></a></p>
        </div>
      </div>
    </section>
  );
}
