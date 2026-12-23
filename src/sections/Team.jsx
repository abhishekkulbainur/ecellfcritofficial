import { useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import Section from '../components/Section';
import HorizontalSlider from '../components/HorizontalSlider';
import TeamCard from '../components/TeamCard';

export default function Team() {
  const { team } = useSiteData();
  const [activeId, setActiveId] = useState(team.departments[0]?.id);
  const dept = team.departments.find((d) => d.id === activeId) || team.departments[0];

  return (
    <Section
      id="team"
      tone="gold"
      title="Our team"
      subtitle="The faculty and students behind the E-Cell."
    >
      {team.faculty && (
        <>
          <h3 className="subhead">Faculty coordinator</h3>
          <TeamCard person={team.faculty} variant="featured" />
        </>
      )}

      <h3 className="subhead">Core committee</h3>
      <HorizontalSlider variant="team" desktopGrid="grid--team" label="Core committee">
        {team.core.map((p) => <TeamCard key={p.id || p.name} person={p} />)}
      </HorizontalSlider>

      <h3 className="subhead">Department teams</h3>
      {dept && (
        <>
          <div className="tabs" role="tablist" aria-label="Departments">
            {team.departments.map((d) => (
              <button
                key={d.id}
                type="button"
                role="tab"
                id={`tab-${d.id}`}
                aria-selected={d.id === dept.id}
                aria-controls="dept-panel"
                className={`filter-btn${d.id === dept.id ? ' is-active' : ''}`}
                onClick={() => setActiveId(d.id)}
              >
                {d.name}
              </button>
            ))}
          </div>
          {dept.head || dept.members?.length > 0 ? (
            <HorizontalSlider
              key={dept.id}
              variant="team"
              desktopGrid="grid--team"
              id="dept-panel"
              role="tabpanel"
              ariaLabelledBy={`tab-${dept.id}`}
            >
              {dept.head && <TeamCard person={dept.head} />}
              {(dept.members || []).map((m) => <TeamCard key={m.id || m.name} person={m} />)}
            </HorizontalSlider>
          ) : (
            <p className="empty">No members listed for this department yet.</p>
          )}
        </>
      )}
    </Section>
  );
}
