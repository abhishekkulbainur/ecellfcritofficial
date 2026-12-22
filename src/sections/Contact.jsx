import { Mail, MapPin, Phone, MapPinned, ExternalLink } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import Section from '../components/Section';
import ContactForm from '../components/ContactForm';
import SampleTag from '../components/SampleTag';

export default function Contact() {
  const { contact, team } = useSiteData();
  const f = team?.faculty;
  return (
    <Section id="contact" tone="raised" title="Contact us" subtitle="Questions about events, sponsorship or joining?">
      <div className="contact-grid">
        <div className="contact-info">
          <ul className="info-list">
            <li>
              <span className="icon-tile"><Mail size={18} aria-hidden="true" /></span>
              <div><h3>Email</h3><a href={`mailto:${contact.email}`}>{contact.email}</a></div>
            </li>
            {contact.phone && (
              <li>
                <span className="icon-tile"><Phone size={18} aria-hidden="true" /></span>
                <div><h3>Phone</h3><a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a></div>
              </li>
            )}
            <li>
              <span className="icon-tile"><MapPin size={18} aria-hidden="true" /></span>
              <div><h3>Address</h3><address>{contact.address.map((l) => <span className="block" key={l}>{l}</span>)}</address></div>
            </li>
          </ul>

          {f && (
            <div className="card card--pad faculty-contact hide-mobile">
              <h3>Faculty coordinator <SampleTag show={f.placeholder} /></h3>
              <p className="faculty-contact__name">{f.name}</p>
              <ul className="info-list info-list--compact">
                {f.email && <li><Mail size={15} aria-hidden="true" /><a href={`mailto:${f.email}`}>{f.email}</a></li>}
                {f.phone && <li><Phone size={15} aria-hidden="true" /><a href={`tel:${f.phone.replace(/\s/g, '')}`}>{f.phone}</a></li>}
              </ul>
            </div>
          )}
        </div>

        <div className="card card--pad contact-form-card">
          <h3>Send a message</h3>
          <ContactForm />
        </div>
      </div>

      {contact.mapEmbedUrl ? (
        <div className="map">
          <iframe title="Map showing the college location" src={contact.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          {contact.mapLink && (
            <a className="btn btn--ghost btn--sm map__link" href={contact.mapLink} target="_blank" rel="noopener noreferrer">
              Open in Google Maps <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      ) : (
        contact.mapLink && (
          <div className="map-link-row hide-mobile">
            <a className="btn btn--ghost btn--sm" href={contact.mapLink} target="_blank" rel="noopener noreferrer">
              <MapPinned size={15} aria-hidden="true" /> Open campus in Google Maps <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        )
      )}
    </Section>
  );
}
