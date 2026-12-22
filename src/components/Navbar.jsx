import { useEffect, useMemo, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import useActiveSection from '../hooks/useActiveSection';
import useBodyLock from '../hooks/useBodyLock';
import Logo from './Logo';
import SocialLinks from './SocialLinks';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const { navLinks } = useSiteData();
  const ids = useMemo(() => navLinks.map((l) => l.id), [navLinks]);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection(ids);
  useBodyLock(open);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className={`navbar${scrolled || open ? ' navbar--solid' : ''}`}>
      <div className="container navbar__inner">
        <a href="#home" className="navbar__brand" onClick={() => setOpen(false)} aria-label="E-Cell FCRIT home">
          <Logo showPartner />
        </a>

        <nav id="primary-nav" className={`navbar__nav${open ? ' is-open' : ''}`} aria-label="Primary">
          <ul>
            {navLinks.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  className={`navbar__link${active === link.id ? ' is-active' : ''}${link.id === 'join' ? ' navbar__link--join' : ''}`}
                  aria-current={active === link.id ? 'true' : undefined}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="navbar__drawer-foot">
            <SocialLinks />
          </div>
        </nav>

        <div className="navbar__controls">
          <ThemeToggle />
          <button
            type="button"
            className="icon-btn navbar__toggle"
            aria-expanded={open}
            aria-controls="primary-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
