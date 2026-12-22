import { useState } from 'react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { authApi } from '../../api/adminApi';
import { useAuth } from '../context/AuthContext';

export default function AccountPage() {
  const { user, refreshUser } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setError('New password must be at least 8 characters and include uppercase, lowercase, and a number.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSaving(true);
    try {
      const res = await authApi.changePassword({ currentPassword, newPassword });
      setSuccess(res.message || 'Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      await refreshUser();
    } catch (err) {
      setError(err.message || 'Failed to change password.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem', maxWidth: '680px' }}>
      <div className="adm-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.85rem' }}>
          <ShieldCheck size={20} style={{ color: 'var(--accent)' }} aria-hidden="true" />
          <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.12rem' }}>
            Signed-in Account
          </h2>
        </div>

        <div className="adm-form-grid">
          <div>
            <div className="adm-label">Name</div>
            <div style={{ marginTop: '0.2rem' }}>{user?.name || '—'}</div>
          </div>
          <div>
            <div className="adm-label">Email</div>
            <div style={{ marginTop: '0.2rem' }}>{user?.email || '—'}</div>
          </div>
          <div>
            <div className="adm-label">Role</div>
            <div style={{ marginTop: '0.25rem' }}>
              <span className="adm-badge adm-badge-gold">
                {String(user?.role || '').replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="adm-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.85rem' }}>
          <KeyRound size={20} style={{ color: 'var(--accent)' }} aria-hidden="true" />
          <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.12rem' }}>
            Change Password
          </h2>
        </div>

        {error && (
          <div className="adm-alert adm-alert-error" role="alert">
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="adm-alert adm-alert-success" role="status">
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
          <div className="adm-field">
            <label className="adm-label" htmlFor="acct-current">
              Current Password
            </label>
            <input
              id="acct-current"
              type="password"
              className="adm-input"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="acct-new">
              New Password
            </label>
            <input
              id="acct-new"
              type="password"
              className="adm-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
            <span className="adm-help">
              Minimum 8 characters, including at least one uppercase letter, lowercase letter, and number.
            </span>
          </div>

          <div className="adm-field">
            <label className="adm-label" htmlFor="acct-confirm">
              Confirm New Password
            </label>
            <input
              id="acct-confirm"
              type="password"
              className="adm-input"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <div>
            <button type="submit" className="adm-btn adm-btn-primary" disabled={saving}>
              {saving ? 'Updating Password...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
