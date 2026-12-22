export default function SiteLoader() {
  return (
    <div className="site-loader" role="status" aria-live="polite" aria-label="Loading E-Cell FCRIT website">
      <div className="site-loader__card">
        <div className="site-loader__logos">
          <span className="logo__frame logo__frame--primary">
            <img
              className="logo__img"
              src="/images/logo-ecell.png"
              alt="E-Cell FCRIT logo"
              decoding="sync"
              fetchPriority="high"
            />
          </span>
          <span className="logo__divider" aria-hidden="true" />
          <span className="logo__frame logo__frame--partner">
            <img
              className="logo__img logo__img--partner"
              src="/images/logo-iic.jpg"
              alt="Institution's Innovation Council logo"
              decoding="sync"
              fetchPriority="high"
            />
          </span>
        </div>

        <p className="site-loader__brand">E-Cell FCRIT</p>
        <div className="site-loader__bar" aria-hidden="true">
          <span className="site-loader__bar-fill" />
        </div>

        <div className="site-loader__skeletons" aria-hidden="true">
          <div className="site-loader__line site-loader__line--lg" />
          <div className="site-loader__line site-loader__line--md" />
          <div className="site-loader__row">
            <span className="site-loader__box" />
            <span className="site-loader__box" />
            <span className="site-loader__box" />
          </div>
        </div>
      </div>
    </div>
  );
}
