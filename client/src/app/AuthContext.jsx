import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setStatus('anonymous');
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadSession() {
      if (!getToken()) {
        setStatus('anonymous');
        return;
      }
      try {
        const payload = await api.get('/auth/me');
        if (cancelled) return;
        setUser(payload.data.user);
        setStatus('authenticated');
      } catch {
        if (cancelled) return;
        setToken(null);
        setUser(null);
        setStatus('anonymous');
      }
    }
    loadSession();
    const onUnauthorized = () => {
      logout();
    };
    window.addEventListener('opsvault:unauthorized', onUnauthorized);
    return () => {
      cancelled = true;
      window.removeEventListener('opsvault:unauthorized', onUnauthorized);
    };
  }, [logout]);

  const login = useCallback(async (email, password) => {
    const payload = await api.post('/auth/login', { email, password }, { token: null });
    setToken(payload.data.token);
    setUser(payload.data.user);
    setStatus('authenticated');
    return payload.data.user;
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const payload = await api.post('/auth/register', { name, email, password }, { token: null });
    return payload.data.user;
  }, []);

  const value = useMemo(
    () => ({ user, status, login, register, logout }),
    [user, status, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
