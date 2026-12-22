import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../../api/adminApi';

const AuthContext = createContext({
  user: null,
  permissions: [],
  loading: true,
  login: async () => {},
  logout: async () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authApi.me();
      setUser(res.user);
      setPermissions(res.permissions || []);
    } catch {
      setUser(null);
      setPermissions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (credentials) => {
    const res = await authApi.login(credentials);
    setUser(res.user);
    setPermissions(res.permissions || []);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      setPermissions([]);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, permissions, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
