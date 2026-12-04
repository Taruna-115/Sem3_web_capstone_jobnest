import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth, homeFor } from '../auth';
import { api } from '../api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) { setUnread(0); return undefined; }
    const get = () => api.get('/notifications').then((d) => setUnread(d.unread)).catch(() => {});
    get();
    const t = setInterval(get, 30000);
    window.addEventListener('jn-notif', get);
    return () => { clearInterval(t); window.removeEventListener('jn-notif', get); };
  }, [user]);

  const links = !user ? [] : user.role === 'candidate'
    ? [['/candidate', 'Dashboard'], ['/candidate/applications', 'Applications'], ['/candidate/profile', 'Profile']]
    : user.role === 'employer' ? [['/employer', 'Dashboard'], ['/employer/company', 'Company'], ['/employer/jobs/new', 'Post a job']]
    : [['/admin', 'Admin']];
  const go = () => setOpen(false);

  return (
    <header className="nav">
      <div className="nav-in">
        <Link to="/" className="logo" onClick={go}>🪺 <span>JobNest</span></Link>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>
        <nav className={open ? 'open' : ''}>
          <NavLink to="/jobs" onClick={go}>Browse jobs</NavLink>
          {links.map(([to, t]) => <NavLink key={to} to={to} end onClick={go}>{t}</NavLink>)}
          {user ? (
            <>
              <Link to="/notifications" className="bell" onClick={go} aria-label="Notifications">🔔{unread > 0 && <b>{unread}</b>}</Link>
              <span className="who">{user.name.split(' ')[0]}</span>
              <button className="btn ghost sm" onClick={() => { logout(); go(); nav('/'); }}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn ghost sm" onClick={go}>Log in</Link>
              <Link to="/register" className="btn sm" onClick={go}>Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
