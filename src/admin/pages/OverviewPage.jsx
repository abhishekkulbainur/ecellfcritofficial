import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Handshake,
  Image,
  Lightbulb,
  Mail,
  Plus,
  Rocket,
  UserPlus,
  Users,
} from 'lucide-react';
import { overviewApi } from '../../api/adminApi';
import { useAuth } from '../context/AuthContext';

const formatTimeAgo = (iso) => {
  if (!iso) return '';
  const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const humanizeAction = (item) => {
  const act = String(item.action || '').toLowerCase();
  const res = String(item.resource || '').replace(/_/g, ' ');
  const summaryText = item.summary ? ` — ${item.summary}` : '';
  if (act.includes('create')) return `Added ${res}${summaryText}`;
  if (act.includes('update')) return `Updated ${res}${summaryText}`;
  if (act.includes('delete')) return `Removed ${res}${summaryText}`;
  if (act.includes('upload')) return `Uploaded media (${res})${summaryText}`;
  return `${item.action || 'Updated'} ${res}${summaryText}`.trim();
};

export default function OverviewPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    overviewApi
      .get()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load dashboard overview.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const overview = data?.overview || {};
  const content = overview.content || {};
  const drafts = overview.drafts || {};
  const submissions = overview.submissions || null;
  const recentUpdates = Array.isArray(overview.recentUpdates) ? overview.recentUpdates.slice(0, 5) : [];

  const cards = [
    {
      label: 'Events',
      live: (content.upcomingEvents || 0) + (content.pastEvents || 0),
      note: drafts.events ? `${drafts.events} draft` : `${content.upcomingEvents || 0} upcoming`,
      to: '/admin/events',
      icon: CalendarDays,
    },
    {
      label: 'Initiatives',
      live: content.initiatives || 0,
      note: drafts.initiatives ? `${drafts.initiatives} draft` : 'Live programs',
      to: '/admin/initiatives',
      icon: Lightbulb,
    },
    {
      label: 'Team Members',
      live: content.teamMembers || 0,
      note: drafts.teamMembers ? `${drafts.teamMembers} hidden` : 'Committee & faculty',
      to: '/admin/team',
      icon: Users,
    },
    {
      label: 'Startups',
      live: content.startups || 0,
      note: drafts.startups ? `${drafts.startups} draft` : 'Listed ventures',
      to: '/admin/startups',
      icon: Rocket,
    },
    {
      label: 'Sponsors',
      live: content.sponsorsAndPartners || 0,
      note: drafts.sponsorsAndPartners ? `${drafts.sponsorsAndPartners} draft` : 'Sponsors & partners',
      to: '/admin/sponsors',
      icon: Handshake,
    },
    {
      label: 'Gallery',
      live: content.galleryItems || 0,
      note: drafts.galleryItems ? `${drafts.galleryItems} draft` : 'Photos & videos',
      to: '/admin/gallery',
      icon: Image,
    },
    {
      label: 'Open Roles',
      live: content.openRoles || 0,
      note: drafts.closedRoles ? `${drafts.closedRoles} closed` : 'Join Us positions',
      to: '/admin/recruitment',
      icon: UserPlus,
    },
  ];

  if (submissions) {
    cards.push({
      label: 'Contact Messages',
      live: submissions.totalEnquiries || 0,
      note: submissions.newEnquiries ? `${submissions.newEnquiries} waiting reply` : 'All reviewed',
      to: '/admin/enquiries',
      icon: Mail,
    });
  }

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <h2 className="adm-page-title">Welcome, {user?.name || 'Admin'}</h2>
          <p className="adm-page-desc">Select any section from the sidebar or cards below to update the website.</p>
        </div>
        <Link to="/admin/events" className="adm-btn adm-btn-primary">
          <Plus size={16} aria-hidden="true" />
          Add Event
        </Link>
      </div>

      {error && (
        <div className="adm-alert adm-alert-error" role="alert">
          <span>{error}</span>
        </div>
      )}

      {!loading && submissions?.newEnquiries > 0 && (
        <div className="adm-alert adm-alert-success" style={{ marginBottom: '1.1rem' }}>
          <span>
            You have <strong>{submissions.newEnquiries}</strong> unread contact{' '}
            {submissions.newEnquiries === 1 ? 'message' : 'messages'}.
          </span>
          <Link to="/admin/enquiries" className="adm-btn adm-btn-outline adm-btn-sm">
            Review Messages
          </Link>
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
                  <div className="adm-stat-head">
                    <span>{card.label}</span>
                    <Icon size={17} aria-hidden="true" />
                  </div>
                  <div className="adm-stat-value">{card.live}</div>
                  <div className="adm-stat-note">{card.note}</div>
                </Link>
              );
            })}
          </div>

          {recentUpdates.length > 0 && (
            <div className="adm-card" style={{ marginTop: '1.25rem' }}>
              <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontFamily: 'var(--font-display)' }}>
                Recent Updates
              </h3>
              <ul className="adm-activity-list">
                {recentUpdates.map((item) => (
                  <li key={item.id} className="adm-activity-item">
                    <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{humanizeAction(item)}</span>
                    <span className="adm-activity-meta">
                      {item.actorEmail} · {formatTimeAgo(item.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
