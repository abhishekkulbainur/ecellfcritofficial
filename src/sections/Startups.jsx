import { useMemo, useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import Section from '../components/Section';
import HorizontalSlider from '../components/HorizontalSlider';
import StartupCard from '../components/StartupCard';

export default function Startups() {
  const { startups } = useSiteData();
  const domains = useMemo(() => ['All', ...new Set(startups.map((s) => s.domain))], [startups]);
  const [filter, setFilter] = useState('All');
  const shown = filter === 'All' ? startups : startups.filter((s) => s.domain === filter);

  return (
    <Section
      id="startups"
      tone="raised"
      title="Student startups"
      subtitle="Ventures built by students in our community."
    >
      <div className="filter-bar" role="group" aria-label="Filter startups by domain">
        {domains.map((d) => (
          <button
            key={d}
            type="button"
            className={`filter-btn${filter === d ? ' is-active' : ''}`}
            aria-pressed={filter === d}
            onClick={() => setFilter(d)}
          >
            {d}
          </button>
        ))}
      </div>
      {shown.length > 0 ? (
        <HorizontalSlider key={filter} variant="startup" desktopGrid="grid--startups" label="Student startups">
          {shown.map((s) => <StartupCard key={s.id} startup={s} />)}
        </HorizontalSlider>
      ) : (
        <p className="empty">No startups in this category yet.</p>
      )}
    </Section>
  );
}
