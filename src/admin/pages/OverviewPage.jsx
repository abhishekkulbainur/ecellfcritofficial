import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CalendarDays,
  Handshake,
  Images,
  Lightbulb,
  Mail,
  Rocket,
  Settings,
  Users,
} from 'lucide-react';
import { overviewApi } from '../../api/adminApi';
import { useAuth } from '../context/AuthContext';

export default function OverviewPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await overviewApi.get();
      setData(res.overview);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const content = data?.content || {};
  const submissions = data?.submissions || null;
  const totalEvents = (content.upcomingEvents || 0) + (content.pastEvents || 0);

  const cards = [
    {
      label: 'Events',
      value: totalEvents,
      sub: `${content.upcomingEvents || 0} upcoming · ${content.pastEvents || 0} past`,
      to: '/admin/events',
      icon: CalendarDays,
    },
    {
      label: 'Team Members',
      value: content.teamMembers ?? 0,
      sub: 'Active faculty & student members',
      to: '/admin/team',
      icon: Users,
    },
    {
      label: 'Initiatives',
      value: content.initiatives ?? 0,
      sub: 'Published programs & drives',
      to: '/admin/initiatives',
      icon: Lightbulb,
    },
    {
      label: 'Startups',
      value: content.startups ?? 0,
      sub: 'Published campus startups',
      to: '/admin/startups',
      icon: Rocket,
    },
    {
      label: 'Sponsors & Partners',
      value: content.sponsorsAndPartners ?? 0,
      sub: 'Published brands & partners',
      to: '/admin/sponsors',
      icon: Handshake,
    },
    {
      label: 'Gallery Items',
      value: content.galleryItems ?? 0,
      sub: 'Published photos & videos',
      to: '/admin/gallery',
      icon: Images,
    },
    {
      label: 'Open Roles',
      value: content.openRoles ?? 0,
      sub: 'Active recruitment positions',
      to: '/admin/recruitment',
      icon: Briefcase,
    },
    ...(submissions
      ? [
          {
            label: 'Contact Enquiries',
            value: submissions.totalEnquiries ?? 0,
            sub: `${submissions.newEnquiries ?? 0} unread / new`,
            to: '/admin/enquiries',
            icon: Mail,
          },
        ]
      : []),
  ];

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <h2 className="adm-page-title">Welcome back, {user?.name || 'Admin'}</h2>
          <p className="adm-page-desc">
            Overview of published website content and incoming contact enquiries.
          </p>
        </div>
        <Link to="/admin/settings" className="adm-btn adm-btn-outline adm-btn-sm">
          <Settings size={15} aria-hidden="true" />
          Site Settings
        </Link>
      </div>

      {error && (
        <div className="adm-alert adm-alert-error" role="alert">
          <span>{error}</span>
          <button type="button" className="adm-btn adm-btn-outline adm-btn-sm" onClick={loadOverview}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="adm-card">Loading overview...</div>
      ) : (
        <>
          <div className="adm-stats-grid">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <Link key={card.label} to={card.to} className="adm-stat-card">
                  <div>
                    <div className="adm-stat-label">{card.label}</div>
                    <div className="adm-stat-value">{card.value}</div>
                    <div className="adm-stat-sub">{card.sub}</div>
                  </div>
                  <div className="adm-stat-icon">
                    <Icon size={19} aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="adm-card">
            <h3 style={{ margin: '0 0 0.65rem', fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>
              Quick Management Links
            </h3>
            <p className="adm-muted" style={{ marginBottom: '1rem' }}>
              All changes saved here update the PostgreSQL database immediately and reflect on the public website.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <Link to="/admin/events" className="adm-btn adm-btn-primary adm-btn-sm">
                Manage Events
              </Link>
              <Link to="/admin/team" className="adm-btn adm-btn-outline adm-btn-sm">
                Manage Team
              </Link>
              <Link to="/admin/sponsors" className="adm-btn adm-btn-outline adm-btn-sm">
                Manage Sponsors
              </Link>
              <Link to="/admin/gallery" className="adm-btn adm-btn-outline adm-btn-sm">
                Upload Gallery Media
              </Link>
              {submissions && (
                <Link to="/admin/enquiries" className="adm-btn adm-btn-outline adm-btn-sm">
                  Review Enquiries ({submissions.newEnquiries ?? 0} new)
                </Link>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
