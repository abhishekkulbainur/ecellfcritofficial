import { CalendarDays, CheckCircle2, Film, Image as ImageIcon, MapPin, Rocket, Users } from 'lucide-react';
import { getIcon } from '../../components/icons';

/**
 * Clean pre-publish visual previews matching the public site cards so faculty can
 * verify layout, images, and copy before clicking "Publish to Website".
 */
export default function RecordPreview({ type, data }) {
  if (!data) return null;

  if (type === 'event') {
    return (
      <div className="adm-preview-card">
        {data.poster ? (
          <img src={data.poster} alt={data.title || 'Event poster'} className="adm-preview-media" />
        ) : (
          <div className="adm-preview-media" style={{ height: '140px', display: 'grid', placeItems: 'center', color: 'var(--muted)' }}>
            <CalendarDays size={28} />
          </div>
        )}
        <div className="adm-preview-body">
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <span className="adm-badge adm-badge-green">{data.category || 'Category'}</span>
            <span className={`adm-badge ${data.status === 'upcoming' ? 'adm-badge-gold' : 'adm-badge-blue'}`}>
              {data.status || 'upcoming'}
            </span>
          </div>
          <h4 style={{ margin: '0.2rem 0 0', fontFamily: 'var(--font-display)', fontSize: '1.12rem' }}>
            {data.title || 'Event Title'}
          </h4>
          <p className="adm-muted">{data.description || 'Short summary will appear here.'}</p>
          <div className="adm-help" style={{ display: 'grid', gap: '0.2rem', marginTop: '0.25rem' }}>
            <span><CalendarDays size={13} style={{ verticalAlign: 'text-bottom' }} /> {data.date || 'Date'} · {data.time || 'Time'}</span>
            <span><MapPin size={13} style={{ verticalAlign: 'text-bottom' }} /> {data.venue || 'Venue'}</span>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'initiative') {
    const Icon = getIcon(data.icon);
    return (
      <div className="adm-preview-card">
        {data.image && (
          <img src={data.image} alt={data.name || 'Initiative visual'} className="adm-preview-media" />
        )}
        <div className="adm-preview-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="adm-stat-icon" style={{ width: '32px', height: '32px' }}>
              <Icon size={16} />
            </span>
            {data.featured && <span className="adm-badge adm-badge-gold">Featured on Home</span>}
          </div>
          <h4 style={{ margin: '0.2rem 0 0', fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
            {data.name || 'Initiative Name'}
          </h4>
          <p className="adm-muted">{data.summary || 'One-line summary appears here.'}</p>
          {data.audience && <div className="adm-help">Audience: {data.audience}</div>}
        </div>
      </div>
    );
  }

  if (type === 'member') {
    return (
      <div className="adm-preview-card" style={{ maxWidth: '300px' }}>
        {data.photo ? (
          <img src={data.photo} alt={data.name || 'Member photo'} className="adm-preview-media" />
        ) : (
          <div className="adm-preview-media" style={{ height: '160px', display: 'grid', placeItems: 'center', color: 'var(--muted)' }}>
            <Users size={30} />
          </div>
        )}
        <div className="adm-preview-body">
          <h4 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.08rem' }}>
            {data.name || 'Full Name'}
          </h4>
          <div style={{ color: 'var(--accent)', fontSize: '0.86rem', fontWeight: 600 }}>
            {data.designation || 'Designation'}{data.departmentLabel ? `, ${data.departmentLabel}` : ''}
          </div>
          {data.bio && <p className="adm-muted">{data.bio}</p>}
        </div>
      </div>
    );
  }

  if (type === 'startup') {
    return (
      <div className="adm-preview-card">
        <div className="adm-preview-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {data.logo ? (
              <img src={data.logo} alt="" style={{ width: '52px', height: '52px', borderRadius: '10px', objectFit: 'cover', border: '1px solid var(--line)' }} />
            ) : (
              <span className="adm-stat-icon"><Rocket size={20} /></span>
            )}
            <div>
              <h4 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.08rem' }}>
                {data.name || 'Startup Name'}
              </h4>
              <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.25rem' }}>
                <span className="adm-badge adm-badge-green">{data.domain || 'Domain'}</span>
                <span className="adm-badge adm-badge-gold">{data.status || 'Stage'}</span>
              </div>
            </div>
          </div>
          <p className="adm-muted">{data.description || 'Startup description appears here.'}</p>
          {data.foundersText && <div className="adm-help">Founders: {data.foundersText}</div>}
          {data.achievement && (
            <div className="adm-badge adm-badge-gold" style={{ width: 'fit-content' }}>
              <CheckCircle2 size={12} /> {data.achievement}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (type === 'sponsor') {
    return (
      <div className="adm-preview-card" style={{ maxWidth: '280px' }}>
        <div className="adm-preview-body" style={{ alignItems: 'center', textAlign: 'center' }}>
          {data.logo ? (
            <img src={data.logo} alt={data.name || 'Logo'} style={{ maxHeight: '90px', maxWidth: '180px', objectFit: 'contain' }} />
          ) : (
            <div style={{ height: '72px', display: 'grid', placeItems: 'center', color: 'var(--muted)' }}>No logo uploaded</div>
          )}
          <strong style={{ fontFamily: 'var(--font-display)' }}>{data.name || 'Brand / Partner Name'}</strong>
          {data.groupName && <span className="adm-help">{data.groupName}</span>}
        </div>
      </div>
    );
  }

  if (type === 'gallery') {
    const isVideo = data.type === 'video';
    return (
      <div className="adm-preview-card">
        {isVideo && data.videoSrc ? (
          <video src={data.videoSrc} poster={data.src || undefined} controls className="adm-preview-media" />
        ) : data.src ? (
          <img src={data.src} alt={data.caption || 'Gallery preview'} className="adm-preview-media" />
        ) : (
          <div className="adm-preview-media" style={{ height: '160px', display: 'grid', placeItems: 'center', color: 'var(--muted)' }}>
            {isVideo ? <Film size={30} /> : <ImageIcon size={30} />}
          </div>
        )}
        <div className="adm-preview-body">
          <span className="adm-badge adm-badge-blue" style={{ width: 'fit-content' }}>
            {data.category || 'Category'} · {data.ratio || '4/3'}
          </span>
          <strong>{data.caption || 'Photo / Video Caption'}</strong>
          {data.event && <span className="adm-help">{data.event}</span>}
        </div>
      </div>
    );
  }

  if (type === 'role') {
    const Icon = getIcon(data.icon);
    const skills = String(data.skillsText || '')
      .split(/,|\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    return (
      <div className="adm-preview-card">
        <div className="adm-preview-body">
          <span className="adm-stat-icon" style={{ width: '34px', height: '34px' }}>
            <Icon size={17} />
          </span>
          <span className="adm-help" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {data.departmentName || 'Department'}
          </span>
          <h4 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.08rem' }}>
            {data.title || 'Role Title'}
          </h4>
          <p className="adm-muted">{data.description || 'Role responsibilities appear here.'}</p>
          {skills.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.25rem' }}>
              {skills.slice(0, 4).map((s) => (
                <span key={s} className="adm-badge adm-badge-muted">{s}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}
