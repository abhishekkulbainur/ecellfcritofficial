const eyebrowMap = {
  'home-initiatives': 'Programmes',
  'home-events': 'Calendar',
  'about-title': '01 · About',
  'initiatives-title': '02 · Initiatives',
  'events-title': '03 · Events',
  'team-title': '04 · People',
  'startups-title': '05 · Ventures',
  'sponsors-title': '06 · Ecosystem',
  'gallery-title': '07 · Archive',
  'join-title': '08 · Careers',
  'contact-title': '09 · Connect',
};

// Clean eyebrow + heading (side subtitles removed for a sharper look).
export default function SectionHeading({ id, title, eyebrow }) {
  const tag = eyebrow ?? eyebrowMap[id];
  return (
    <header className="section-heading">
      {tag && <p className="eyebrow">{tag}</p>}
      <h2 id={id}>{title}</h2>
    </header>
  );
}
