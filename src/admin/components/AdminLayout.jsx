import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  CalendarDays,
  ExternalLink,
  Handshake,
  Images,
  KeyRound,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Mail,
  Menu,
  Rocket,
  Settings,
  Users,
  X,
} from 'lucide-react';
import ThemeToggle from '../../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard Home', icon: LayoutDashboard, end: true },
  { section: 'Website Content' },
  { to: '/admin/events', label: 'Events & Workshops', icon: CalendarDays },
  { to: '/admin/initiatives', label: 'Programs & Initiatives', icon: Lightbulb },
  { to: '/admin/team', label: 'Team & Departments', icon: Users },
  { to: '/admin/startups', label: 'Student Startups', icon: Rocket },
  { to: '/admin/sponsors', label: 'Sponsors & Partners', icon: Handshake },
  { to: '/admin/gallery', label: 'Photo & Video Gallery', icon: Images },
  { to: '/admin/recruitment', label: 'Team Recruitment', icon: Briefcase },
  { section: 'Messages & Settings' },
  { to: '/admin/enquiries', label: 'Contact Messages', icon: Mail },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
  { to: '/admin/account', label: 'Account & Password', icon: KeyRound },
];

const PAGE_TITLES = {
  '/admin': 'Dashboard Overview',
  '/admin/events': 'Events & Workshops',
  '/admin/initiatives': 'Programs & Initiatives',
  '/admin/team': 'Team & Departments',
  '/admin/startups': 'Student Startups',
  '/admin/sponsors': 'Sponsors & Partners',
  '/admin/gallery': 'Photo & Video Gallery',
  '/admin/recruitment': 'Team Recruitment Roles',
  '/admin/enquiries': 'Contact Messages',
  '/admin/settings': 'Website Settings & Logos',
  '/admin/account': 'Your Account & Password',
};

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const heading = PAGE_TITLES[pathname] || 'Admin Dashboard';

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/admin/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="adm-shell">
      <div
        className={`adm-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`adm-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Admin navigation">
        <div className="adm-sidebar-brand">
          <div className="adm-brand-lockup">
            <span className="adm-brand-mark">EC</span>
            <div>
              <div className="adm-brand-title">E-Cell FCRIT</div>
              <div className="adm-brand-sub">Website Manager</div>
            </div>
          </div>
          <button
            type="button"
            className="adm-close-drawer"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="adm-nav">
          {NAV_ITEMS.map((item, idx) => {
            if (item.section) {
              return (
                <div key={`sec-${idx}`} className="adm-nav-section">
                  {item.section}
                </div>
              );
            }
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `adm-nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="adm-sidebar-footer">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="adm-btn adm-btn-outline adm-btn-sm"
          >
            <ExternalLink size={15} aria-hidden="true" />
            Open Live Website
          </a>
        </div>
      </aside>

      <div className="adm-main">
        <header className="adm-topbar">
          <div className="adm-topbar-left">
            <button
              type="button"
              className="adm-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={19} />
            </button>
            <h1 className="adm-page-heading">{heading}</h1>
          </div>

          <div className="adm-topbar-right">
            {user && (
              <div className="adm-user-pill">
                <span className="adm-user-email">{user.name || user.email}</span>
                <span className="adm-role-badge">{String(user.role || '').replace('_', ' ')}</span>
              </div>
            )}
            <ThemeToggle />
            <button
              type="button"
              className="adm-btn adm-btn-outline adm-btn-sm"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
            </button>
          </div>
        </header>

        <main className="adm-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
