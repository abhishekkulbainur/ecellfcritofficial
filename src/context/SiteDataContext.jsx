import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as fallbackData from '../data/ecellData';
import { fetchPublicSiteData } from '../api/publicApi';

const SiteDataContext = createContext({
  ...fallbackData,
  status: 'ready',
  error: null,
  isFallback: true,
  reload: () => {},
});

function mergeSiteData(base, incoming) {
  if (!incoming || typeof incoming !== 'object') return base;
  return {
    siteConfig: incoming.siteConfig ?? base.siteConfig,
    brand: incoming.brand ? { ...base.brand, ...incoming.brand } : base.brand,
    navLinks: base.navLinks, // Always keep DOM-matched navLinks from static config
    socials: Array.isArray(incoming.socials) ? incoming.socials : base.socials,
    hero: incoming.hero ?? base.hero,
    stats: Array.isArray(incoming.stats) ? incoming.stats : base.stats,
    intro: incoming.intro ?? base.intro,
    about: incoming.about ?? base.about,
    initiatives: Array.isArray(incoming.initiatives) ? incoming.initiatives : base.initiatives,
    events: Array.isArray(incoming.events) ? incoming.events : base.events,
    team: incoming.team
      ? {
          faculty: incoming.team.faculty ?? null,
          core: Array.isArray(incoming.team.core) ? incoming.team.core : base.team.core,
          departments: Array.isArray(incoming.team.departments)
            ? incoming.team.departments
            : base.team.departments,
        }
      : base.team,
    startups: Array.isArray(incoming.startups) ? incoming.startups : base.startups,
    sponsorTiers: Array.isArray(incoming.sponsorTiers) ? incoming.sponsorTiers : base.sponsorTiers,
    partnerGroups: Array.isArray(incoming.partnerGroups) ? incoming.partnerGroups : base.partnerGroups,
    galleryItems: Array.isArray(incoming.galleryItems) ? incoming.galleryItems : base.galleryItems,
    recruitment: incoming.recruitment ?? base.recruitment,
    contact: incoming.contact ?? base.contact,
  };
}

export function SiteDataProvider({ children }) {
  const [data, setData] = useState(() => ({ ...fallbackData }));
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [isFallback, setIsFallback] = useState(true);

  const load = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const remote = await fetchPublicSiteData();
      setData(mergeSiteData(fallbackData, remote));
      setIsFallback(false);
      setStatus('ready');
    } catch (err) {
      console.warn('[site-data] Using static ecellData fallback:', err.message);
      setError(err.message);
      setIsFallback(true);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <SiteDataContext.Provider value={{ ...data, status, error, isFallback, reload: load }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  return useContext(SiteDataContext);
}
