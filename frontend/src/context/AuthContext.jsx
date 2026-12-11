import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import client, { TOKEN_KEY, USER_KEY } from '../api/client';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const toast = useToast();
  const [user, setUser] = useState(readStoredUser);
  // `ready` is false only while a stored token is being re-checked on page load
  const [ready, setReady] = useState(!localStorage.getItem(TOKEN_KEY));

  const saveUser = (u) => {
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
  };

  // On first load, refresh the user from the server (also catches expired tokens)
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    client
      .get('/auth/me')
      .then(({ data }) => saveUser(data.data.user))
      .catch(() => {}) // a 401 is handled by the axios interceptor
      .finally(() => setReady(true));
  }, []);

  // The axios interceptor fires this when the token is rejected
  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      toast.error('Your session has expired. Please log in again.');
    };
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [toast]);

  const login = useCallback(async (username, password) => {
    const { data } = await client.post('/auth/login', { username, password });
    localStorage.setItem(TOKEN_KEY, data.data.token);
    saveUser(data.data.user);
    return data.data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, ready, login, logout }), [user, ready, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
