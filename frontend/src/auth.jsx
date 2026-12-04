import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api, store } from './api';
import { Spinner } from './components/ui';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);
export const homeFor = (u) => (!u ? '/login' : u.role === 'admin' ? '/admin' : u.role === 'employer' ? '/employer' : '/candidate');

export function AuthProvider({ children }) {
  const [user, setUser] = useState(store.user);
  const [loading, setLoading] = useState(!!store.token);

  useEffect(() => {
    if (!store.token) return;
    api.get('/auth/me').then((d) => { setUser(d.user); store.set(store.token, d.user); }).catch(() => setUser(null)).finally(() => setLoading(false));
    const out = () => setUser(null);
    window.addEventListener('jn-logout', out);
    return () => window.removeEventListener('jn-logout', out);
  }, []);

  const login = (d) => { store.set(d.token, d.user); setUser(d.user); };
  const logout = () => { store.clear(); setUser(null); };
  return <Ctx.Provider value={{ user, loading, login, logout, setUser }}>{children}</Ctx.Provider>;
}

// Protected route with role-based access
export function Protected({ roles, children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user)} replace />;
  return children;
}
