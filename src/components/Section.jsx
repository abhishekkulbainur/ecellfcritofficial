import SectionHeading from './SectionHeading';

// Wrapper used by every page section: handles the id, spacing and heading.
// tone="raised" gives the section a slightly lighter background to separate it from its neighbours.
export default function Section({ id, title, subtitle, tone = 'base', children }) {
  return (
    <section id={id} className={`section section--${tone}`} aria-labelledby={`${id}-title`}>
      <div className="container">
        <SectionHeading id={`${id}-title`} title={title} subtitle={subtitle} />
        {children}
      </div>
    </section>
  );
}
