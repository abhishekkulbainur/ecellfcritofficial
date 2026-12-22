import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import './admin.css';
import AdminLayout from './components/AdminLayout';
import { AuthProvider, useAuth } from './context/AuthContext';
import AccountPage from './pages/AccountPage';
import EnquiriesPage from './pages/EnquiriesPage';
import EventsPage from './pages/EventsPage';
import GalleryPage from './pages/GalleryPage';
import InitiativesPage from './pages/InitiativesPage';
import LoginPage from './pages/LoginPage';
import OverviewPage from './pages/OverviewPage';
import RecruitmentPage from './pages/RecruitmentPage';
import SettingsPage from './pages/SettingsPage';
import SponsorsPage from './pages/SponsorsPage';
import StartupsPage from './pages/StartupsPage';
import TeamPage from './pages/TeamPage';

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="adm-shell adm-login-page">
        <div className="adm-card">Checking administrator session...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}

export default function AdminApp() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <RequireAuth>
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<OverviewPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="initiatives" element={<InitiativesPage />} />
          <Route path="team" element={<TeamPage />} />
          <Route path="startups" element={<StartupsPage />} />
          <Route path="sponsors" element={<SponsorsPage />} />
          <Route path="gallery" element={<GalleryPage />} />
          <Route path="recruitment" element={<RecruitmentPage />} />
          <Route path="enquiries" element={<EnquiriesPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="account" element={<AccountPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AuthProvider>
  );
}
