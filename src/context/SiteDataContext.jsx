import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as fallbackData from '../data/ecellData';
import { fetchPublicSiteData } from '../api/publicApi';

const CACHE_KEY = 'ecell-public-site-data-v1';

const SiteDataContext = createContext({
  ...fallbackData,
  status: 'ready',
  error: null,
  isFallback: true,
  reload: () => {},
});

function readCachedSiteData() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function writeCachedSiteData(remote) {
  if (typeof window === 'undefined' || !remote || typeof remote !== 'object') return;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(remote));
  } catch {
    // Ignore quota/privacy storage errors
  }
}

function preloadImage(src, timeoutMs = 1500) {
  if (!src || typeof Image === 'undefined') return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    const timer = window.setTimeout(resolve, timeoutMs);
    const done = () => {
      window.clearTimeout(timer);
      resolve();
    };
    img.onload = done;
    img.onerror = done;
    img.src = src;
  });
}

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
  const [data, setData] = useState(() => {
    const cached = readCachedSiteData();
    return cached ? mergeSiteData(fallbackData, cached) : { ...fallbackData };
  });
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [isFallback, setIsFallback] = useState(() => !readCachedSiteData());

  const load = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const remote = await fetchPublicSiteData();
      // Preload navbar logos before swapping state so header images never flicker
      await Promise.all([
        preloadImage(remote?.brand?.logo),
        preloadImage(remote?.brand?.partnerLogo),
      ]);
      setData(mergeSiteData(fallbackData, remote));
      writeCachedSiteData(remote);
      setIsFallback(false);
      setStatus('ready');
    } catch (err) {
      console.warn('[site-data] Using cached/static fallback:', err.message);
      setError(err.message);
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
