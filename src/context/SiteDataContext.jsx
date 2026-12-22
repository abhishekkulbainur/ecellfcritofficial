import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import * as fallbackData from '../data/ecellData';
import { fetchPublicSiteData } from '../api/publicApi';

const CACHE_KEY = 'ecell-public-site-data-v1';

const SiteDataContext = createContext({
  ...fallbackData,
  status: 'loading',
  error: null,
  isFallback: false,
  hasData: false,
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
  const initialCachedRef = useRef(readCachedSiteData());
  const hasRealDataRef = useRef(Boolean(initialCachedRef.current));
  const [data, setData] = useState(() =>
    initialCachedRef.current ? mergeSiteData(fallbackData, initialCachedRef.current) : null
  );
  const [status, setStatus] = useState(() => (initialCachedRef.current ? 'ready' : 'loading'));
  const [error, setError] = useState(null);
  const [isFallback, setIsFallback] = useState(false);

  const load = useCallback(async ({ force = false } = {}) => {
    setError(null);
    if (!hasRealDataRef.current) {
      setStatus('loading');
    }

    try {
      const remote = await fetchPublicSiteData({ force });
      await Promise.all([
        preloadImage(remote?.brand?.logo),
        preloadImage(remote?.brand?.partnerLogo),
      ]);
      hasRealDataRef.current = true;
      setData(mergeSiteData(fallbackData, remote));
      writeCachedSiteData(remote);
      setIsFallback(false);
      setStatus('ready');
    } catch (err) {
      console.warn('[site-data] Backend unreachable, using fallback data:', err.message);
      setError(err.message);
      // Use static fallback only on genuine API failure when no verified DB data exists
      if (!hasRealDataRef.current) {
        setData({ ...fallbackData });
        setIsFallback(true);
      }
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const effective = data || fallbackData;

  return (
    <SiteDataContext.Provider
      value={{
        ...effective,
        status,
        error,
        isFallback,
        hasData: Boolean(data),
        reload: () => load({ force: true }),
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  return useContext(SiteDataContext);
}
