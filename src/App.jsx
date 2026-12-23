import { useEffect } from 'react';
import { SiteDataProvider, useSiteData } from './context/SiteDataContext';
import Navbar from './components/Navbar';
import MobileBottomNav from './components/MobileBottomNav';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
import SiteLoader from './components/SiteLoader';
import Home from './sections/Home';
import About from './sections/About';
import Initiatives from './sections/Initiatives';
import Events from './sections/Events';
import Team from './sections/Team';
import Startups from './sections/Startups';
import Sponsors from './sections/Sponsors';
import Gallery from './sections/Gallery';
import JoinUs from './sections/JoinUs';
import Contact from './sections/Contact';

function PublicSite() {
  const { status, hasData, brand } = useSiteData();

  useEffect(() => {
    if (hasData && brand?.shortName) {
      document.title = brand.collegeName
        ? `${brand.shortName} | ${brand.collegeName}`
        : `${brand.shortName} | Entrepreneurship Cell`;
    }
  }, [hasData, brand?.shortName, brand?.collegeName]);

  useEffect(() => {
    if (!hasData) return undefined;

    if (window.location.hash) {
      const targetId = window.location.hash.slice(1);
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'auto' });
      }
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) return undefined;

    const targets = document.querySelectorAll(
      '.section-heading, .stats, .intro, .about-story, .vm-card, .objective, .college-panel, .cta, .contact-grid, .slider'
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );

    targets.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
        el.classList.add('is-revealed');
      } else {
        el.classList.add('reveal-item');
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [hasData]);

  // Do not render placeholder content while awaiting the initial API response
  if (!hasData && status === 'loading') {
    return <SiteLoader />;
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main id="main">
        <Home />
        <About />
        <Initiatives />
        <Events />
        <Team />
        <Startups />
        <Sponsors />
        <Gallery />
        <JoinUs />
        <Contact />
      </main>
      <Footer />
      <MobileBottomNav />
      <BackToTop />
    </>
  );
}

export default function App() {
  return (
    <SiteDataProvider>
      <PublicSite />
    </SiteDataProvider>
  );
}
