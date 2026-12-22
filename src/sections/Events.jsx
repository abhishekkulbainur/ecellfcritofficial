import { useSiteData } from '../context/SiteDataContext';
import Section from '../components/Section';
import HorizontalSlider from '../components/HorizontalSlider';
import EventCard from '../components/EventCard';

export default function Events() {
  const { events } = useSiteData();
  const upcoming = events.filter((e) => e.status === 'upcoming');
  const past = events.filter((e) => e.status === 'past');

  return (
    <Section
      id="events"
      tone="raised"
      title="Events"
      subtitle="Workshops, talks and competitions."
    >
      <div className="events-group events-group--upcoming">
        <h3 className="subhead">Upcoming <span className="count">{upcoming.length}</span></h3>
        {upcoming.length > 0 ? (
          <HorizontalSlider variant="card" desktopGrid="grid--cards" label="Upcoming events">
            {upcoming.map((e) => <EventCard key={e.id} event={e} variant="upcoming" />)}
          </HorizontalSlider>
        ) : (
          <p className="empty">No upcoming events right now. Follow us to hear first.</p>
        )}
      </div>

      <div className="events-group events-group--past">
        <h3 className="subhead">Past <span className="count">{past.length}</span></h3>
        {past.length > 0 ? (
          <HorizontalSlider variant="card" desktopGrid="grid--cards" label="Past events">
            {past.map((e) => <EventCard key={e.id} event={e} variant="past" />)}
          </HorizontalSlider>
        ) : (
          <p className="empty">Past events will appear here soon.</p>
        )}
      </div>
    </Section>
  );
}
