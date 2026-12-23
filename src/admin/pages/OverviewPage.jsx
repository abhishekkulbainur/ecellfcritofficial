import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Clock,
  EyeOff,
  Handshake,
  Image,
  Lightbulb,
  Mail,
  Plus,
  Rocket,
  Settings,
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
  if (act.includes('create')) return `Added new ${res}${summaryText}`;
  if (act.includes('update')) return `Updated ${res}${summaryText}`;
  if (act.includes('delete')) return `Removed ${res}${summaryText}`;
  if (act.includes('upload')) return `Uploaded media to ${res}${summaryText}`;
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
  const recentUpdates = Array.isArray(overview.recentUpdates) ? overview.recentUpdates : [];

  const totalDrafts =
    (drafts.events || 0) +
    (drafts.initiatives || 0) +
    (drafts.teamMembers || 0) +
    (drafts.startups || 0) +
    (drafts.sponsorsAndPartners || 0) +
    (drafts.galleryItems || 0) +
    (drafts.closedRoles || 0);

  const cards = [
    {
      label: 'Events & Workshops',
      live: (content.upcomingEvents || 0) + (content.pastEvents || 0),
      draft: drafts.events || 0,
      note: `${content.upcomingEvents || 0} upcoming · ${content.pastEvents || 0} past`,
      to: '/admin/events',
      icon: CalendarDays,
    },
    {
      label: 'Programs & Initiatives',
      live: content.initiatives || 0,
      draft: drafts.initiatives || 0,
      note: 'Published E-Cell programs',
      to: '/admin/initiatives',
      icon: Lightbulb,
    },
    {
      label: 'Team Members',
      live: content.teamMembers || 0,
      draft: drafts.teamMembers || 0,
      note: 'Faculty & student committee',
      to: '/admin/team',
      icon: Users,
    },
    {
      label: 'Student Startups',
      live: content.startups || 0,
      draft: drafts.startups || 0,
      note: 'Incubated & alumni ventures',
      to: '/admin/startups',
      icon: Rocket,
    },
    {
      label: 'Sponsors & Partners',
      live: content.sponsorsAndPartners || 0,
      draft: drafts.sponsorsAndPartners || 0,
      note: 'Displayed on website',
      to: '/admin/sponsors',
      icon: Handshake,
    },
    {
      label: 'Photo & Video Gallery',
      live: content.galleryItems || 0,
      draft: drafts.galleryItems || 0,
      note: 'Photos & highlight reels',
      to: '/admin/gallery',
      icon: Image,
    },
    {
      label: 'Open Team Roles',
      live: content.openRoles || 0,
      draft: drafts.closedRoles || 0,
      note: 'Visible in Join Us section',
      to: '/admin/recruitment',
      icon: UserPlus,
    },
  ];

  if (submissions) {
    cards.push({
      label: 'Contact Messages',
      live: submissions.totalEnquiries || 0,
      draft: 0,
      draftLabel: submissions.newEnquiries ? `${submissions.newEnquiries} waiting for reply` : '',
      note: submissions.newEnquiries ? 'Action needed: new messages' : 'All messages reviewed',
      to: '/admin/enquiries',
      icon: Mail,
    });
  }

  return (
    <div>
      <div className="adm-page-header">
        <div>
          <h2 className="adm-page-title">Welcome, {user?.name || 'Administrator'}</h2>
          <p className="adm-page-desc">
            Overview of everything live on the E-Cell FCRIT website, saved drafts, and recent updates.
          </p>
        </div>
        <Link to="/admin/settings" className="adm-btn adm-btn-outline">
          <Settings size={16} aria-hidden="true" />
          Edit Website Info & Logos
        </Link>
      </div>

      {error && (
        <div className="adm-alert adm-alert-error" role="alert">
          <span>{error}</span>
        </div>
      )}

      {/* Quick Actions for Faculty */}
      <div className="adm-card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontFamily: 'var(--font-display)' }}>Quick Actions</h3>
          <span className="adm-hint">Jump straight to a common task</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
          <Link to="/admin/events" className="adm-btn adm-btn-primary">
            <Plus size={16} aria-hidden="true" />
            Add New Event
          </Link>
          <Link to="/admin/initiatives" className="adm-btn adm-btn-outline">
            <Lightbulb size={16} aria-hidden="true" />
            Manage Programs
          </Link>
          <Link to="/admin/team" className="adm-btn adm-btn-outline">
            <Users size={16} aria-hidden="true" />
            Update Team Members
          </Link>
          <Link to="/admin/gallery" className="adm-btn adm-btn-outline">
            <Image size={16} aria-hidden="true" />
            Upload Photos or Videos
          </Link>
          <Link to="/admin/sponsors" className="adm-btn adm-btn-outline">
            <Handshake size={16} aria-hidden="true" />
            Manage Sponsors
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="adm-card">Loading website overview...</div>
      ) : (
        <>
          {/* Pending Attention Banner */}
          {(totalDrafts > 0 || (submissions?.newEnquiries || 0) > 0) && (
            <div className="adm-card" style={{ marginBottom: '1.25rem', borderColor: 'var(--accent)' }}>
              <h3 style={{ margin: '0 0 0.6rem', fontSize: '1rem', fontFamily: 'var(--font-display)' }}>
                Pending Actions
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {(submissions?.newEnquiries || 0) > 0 && (
                  <Link to="/admin/enquiries" className="adm-badge adm-badge-gold" style={{ textDecoration: 'none', padding: '0.45rem 0.8rem', fontSize: '0.86rem' }}>
                    <Mail size={14} aria-hidden="true" />
                    {submissions.newEnquiries} new contact {submissions.newEnquiries === 1 ? 'message' : 'messages'} waiting for reply
                  </Link>
                )}
                {totalDrafts > 0 && (
                  <span className="adm-badge adm-badge-muted" style={{ padding: '0.45rem 0.8rem', fontSize: '0.86rem' }}>
                    <EyeOff size={14} aria-hidden="true" />
                    {totalDrafts} hidden {totalDrafts === 1 ? 'draft' : 'drafts'} saved (not yet published to website)
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Published & Draft Counts */}
          <div className="adm-stats-grid">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <Link key={card.label} to={card.to} className="adm-stat-card">
                  <div className="adm-stat-head">
                    <span>{card.label}</span>
                    <Icon size={18} aria-hidden="true" />
                  </div>
                  <div className="adm-stat-value">{card.live}</div>
                  <div className="adm-stat-badges">
                    <span className="adm-badge adm-badge-green">
                      {card.label === 'Contact Messages' ? 'Total' : 'Live on Website'}: {card.live}
                    </span>
                    {card.draft > 0 && (
                      <span className="adm-badge adm-badge-muted">
                        Drafts: {card.draft}
                      </span>
                    )}
                    {card.draftLabel && (
                      <span className="adm-badge adm-badge-gold">{card.draftLabel}</span>
                    )}
                  </div>
                  <div className="adm-stat-note" style={{ marginTop: '0.45rem' }}>{card.note}</div>
                </Link>
              );
            })}
          </div>

          {/* Recent Updates & Quick Tips */}
          <div className="adm-split-grid">
            <div className="adm-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontFamily: 'var(--font-display)' }}>
                  Recent Website Updates
                </h3>
                <Clock size={16} style={{ color: 'var(--muted)' }} aria-hidden="true" />
              </div>

              {recentUpdates.length === 0 ? (
                <p className="adm-hint">Recent edits made by administrators will appear here.</p>
              ) : (
                <ul className="adm-activity-list">
                  {recentUpdates.map((item) => (
                    <li key={item.id} className="adm-activity-item">
                      <strong style={{ fontSize: '0.9rem' }}>{humanizeAction(item)}</strong>
                      <span className="adm-activity-meta">
                        By {item.actorEmail} · {formatTimeAgo(item.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="adm-card">
              <h3 style={{ margin: '0 0 0.7rem', fontSize: '1.05rem', fontFamily: 'var(--font-display)' }}>
                Quick Guide for Committee & Faculty
              </h3>
              <ul className="adm-activity-list">
                <li className="adm-activity-item">
                  <strong>Save as Draft vs Publish</strong>
                  <span className="adm-activity-meta">
                    Click &ldquo;Save as Draft&rdquo; to save work privately before showing it on the public website. Click &ldquo;Publish to Website&rdquo; when ready.
                  </span>
                </li>
                <li className="adm-activity-item">
                  <strong>Preview Before Publishing</strong>
                  <span className="adm-activity-meta">
                    Every Add/Edit popup has a &ldquo;Preview&rdquo; tab at the top so you can check how cards and photos look first.
                  </span>
                </li>
                <li className="adm-activity-item">
                  <strong>Automatic Draft Backup</strong>
                  <span className="adm-activity-meta">
                    Forms automatically save your typed work on this device if you accidentally close a window before finishing.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
