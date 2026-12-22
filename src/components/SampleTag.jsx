import { useSiteData } from '../context/SiteDataContext';

// Small "Sample" badge shown on placeholder items. Controlled from database/ecellData.js.
export default function SampleTag({ show, floating = false }) {
  const { siteConfig } = useSiteData();
  if (!show || !siteConfig?.showPlaceholderTags) return null;
  return <span className={`sample-tag${floating ? ' sample-tag--floating' : ''}`}>Sample</span>;
}
