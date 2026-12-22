import { useSiteData } from '../context/SiteDataContext';

// Displays the primary E-Cell FCRIT logo first and, when configured in header mode,
// the associated partner organisation's logo side by side cleanly on both light and dark themes.
export default function Logo({ showPartner = false }) {
  const { brand } = useSiteData();
  const hasPartner = Boolean(showPartner && brand.partnerLogo);

  return (
    <span className={`logo${hasPartner ? ' logo--dual' : ''}`}>
      <span className="logo__logos">
        {brand.logo ? (
          <span className="logo__frame logo__frame--primary">
            <img
              className="logo__img"
              src={brand.logo}
              alt={`${brand.shortName || 'E-Cell FCRIT'} logo`}
              decoding="sync"
              fetchPriority="high"
            />
          </span>
        ) : (
          <span className="logo__mark" aria-hidden="true">E</span>
        )}
        {hasPartner && (
          <>
            <span className="logo__divider" aria-hidden="true" />
            <span className="logo__frame logo__frame--partner">
              <img
                className="logo__img logo__img--partner"
                src={brand.partnerLogo}
                alt="Associated organisation logo"
                decoding="sync"
                fetchPriority="high"
              />
            </span>
          </>
        )}
      </span>
      <span className="logo__text">
        <strong>{brand.shortName}</strong>
        <small>{brand.collegeName}</small>
      </span>
    </span>
  );
}
