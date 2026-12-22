import { useSiteData } from '../context/SiteDataContext';
import Logo from './Logo';
import SocialLinks from './SocialLinks';

export default function Footer() {
  const { brand, navLinks, contact } = useSiteData();
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__about">
          <a href="#home" aria-label="Back to the top of the page"><Logo /></a>
          <p>{brand.tagline}</p>
          <SocialLinks />
        </div>
        <nav aria-label="Footer">
          <h2 className="footer__title">Explore</h2>
          <ul className="footer__links">
            {navLinks.map((l) => (
              <li key={l.id}><a href={`#${l.id}`}>{l.label}</a></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="footer__title">Get in touch</h2>
          <ul className="footer__contact">
            <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
            {contact.phone && <li><a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a></li>}
            {contact.address.map((line) => <li key={line}>{line}</li>)}
          </ul>
        </div>
      </div>
      <div className="container footer__bottom">
        <p>&copy; {new Date().getFullYear()} {brand.fullName}, {brand.collegeName}</p>
      </div>
    </footer>
  );
}
