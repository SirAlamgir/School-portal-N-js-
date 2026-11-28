'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import { clearCache } from '@/lib/useGet';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  // Re-validate the saved session on load
  useEffect(() => {
    if (!localStorage.getItem('token')) { setBooting(false); return; }
    try { setUser(JSON.parse(localStorage.getItem('user'))); } catch { /* ignore */ }
    api.get('/auth/me')
      .then(({ data }) => {
        const u = { id: data.id || data._id, name: data.name, email: data.email, role: data.role };
        localStorage.setItem('user', JSON.stringify(u));
        setUser(u);
      })
      .catch(() => { localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); })
      .finally(() => setBooting(false));
  }, []);

  // Heartbeat so the admin can see who is online right now
  useEffect(() => {
    if (user?.role !== 'teacher') return;
    const t = setInterval(() => { if (!document.hidden) api.get('/auth/me').catch(() => {}); }, 60000);
    return () => clearInterval(t);
  }, [user]);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    clearCache();
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try { if (user?.role === 'teacher') await api.post('/auth/logout'); } catch { /* ignore */ }
    clearCache();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, [user]);

  return <AuthContext.Provider value={{ user, booting, login, logout }}>{children}</AuthContext.Provider>;
}
