import { useEffect } from 'react';
import { SiteDataProvider, useSiteData } from './context/SiteDataContext';
import Navbar from './components/Navbar';
import MobileBottomNav from './components/MobileBottomNav';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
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
  const { status, brand } = useSiteData();

  useEffect(() => {
    if (brand?.shortName) {
      document.title = brand.collegeName
        ? `${brand.shortName} | ${brand.collegeName}`
        : `${brand.shortName} | Entrepreneurship Cell`;
    }
  }, [brand?.shortName, brand?.collegeName]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) return undefined;

    const targets = document.querySelectorAll('.section-heading, .stats, .college-panel, .cta');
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
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main id="main" aria-busy={status === 'loading' ? 'true' : undefined}>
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
