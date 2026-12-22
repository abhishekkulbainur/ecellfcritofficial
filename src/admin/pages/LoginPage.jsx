import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, LogIn } from 'lucide-react';
import ThemeToggle from '../../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="adm-shell adm-login-page">
      <div className="adm-login-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.25rem',
          }}
        >
          <div className="adm-brand-lockup">
            <span className="adm-brand-mark">EC</span>
            <div>
              <div className="adm-brand-title">E-Cell FCRIT</div>
              <div className="adm-brand-sub">Admin Console</div>
            </div>
          </div>
          <ThemeToggle />
        </div>

        <h1 className="adm-page-title" style={{ fontSize: '1.35rem', marginBottom: '0.3rem' }}>
          Sign in to Dashboard
        </h1>
        <p className="adm-page-desc" style={{ marginBottom: '1.25rem' }}>
          Enter your committee administrator credentials to manage website content.
        </p>

        {error && (
          <div className="adm-alert adm-alert-error" role="alert">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="adm-field">
            <label className="adm-label" htmlFor="login-email">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              className="adm-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@ecellfcrit.org"
              autoComplete="email"
              required
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="adm-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            className="adm-btn adm-btn-primary"
            disabled={submitting || loading}
            style={{ width: '100%', padding: '0.68rem 1rem', marginTop: '0.25rem' }}
          >
            {submitting ? (
              <>
                <Lock size={16} aria-hidden="true" />
                Signing in...
              </>
            ) : (
              <>
                <LogIn size={16} aria-hidden="true" />
                Sign In
              </>
            )}
          </button>
        </form>

        <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--line)' }}>
          <Link to="/" className="adm-btn adm-btn-ghost adm-btn-sm" style={{ paddingLeft: 0 }}>
            <ArrowLeft size={15} aria-hidden="true" />
            Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
