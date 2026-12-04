import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const T = createContext(() => {});
export const useToast = () => useContext(T);
export function ToastProvider({ children }) {
  const [list, setList] = useState([]);
  const push = useCallback((message, kind = 'ok') => {
    const id = Math.random();
    setList((l) => [...l, { id, message, kind }]);
    setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), 3800);
  }, []);
  return (
    <T.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">{list.map((t) => <div key={t.id} className={`toast ${t.kind}`}>{t.message}</div>)}</div>
    </T.Provider>
  );
}

export const Spinner = () => <div className="spinner-wrap"><div className="spinner" /></div>;
export const Empty = ({ icon = '🌱', title, children }) => <div className="empty"><div className="empty-icon">{icon}</div><h3>{title}</h3>{children}</div>;
export const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
export const StatusBadge = ({ s }) => <span className={`badge st-${s}`}>{s}</span>;

export const Avatar = ({ name = '?', src, size = 48 }) => (
  src ? <img className="avatar" src={src} alt="" style={{ width: size, height: size }} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
    : <div className="avatar ph" style={{ width: size, height: size, fontSize: size / 2.3 }}>{name[0]?.toUpperCase()}</div>
);

export function JobCard({ job }) {
  const c = job.company || {};
  const days = job.deadline ? Math.ceil((new Date(job.deadline) - Date.now()) / 864e5) : null;
  return (
    <Link to={`/jobs/${job._id}`} className="card job-card glow">
      <div className="row gap">
        <Avatar name={c.name} src={c.logo} />
        <div className="grow">
          <h3 className="job-title">{job.title}</h3>
          <div className="muted small">{c.name}{c.verificationStatus === 'verified' && <span title="Verified company" className="tick"> ✓</span>}</div>
        </div>
      </div>
      <div className="chips">
        <span className={`chip ${job.type}`}>{job.type}</span>
        <span className="chip">{job.workMode}</span>
        {job.location && <span className="chip">📍 {job.location}</span>}
      </div>
      {job.salary && <div className="salary">{job.salary}</div>}
      <div className="chips">{job.skills?.slice(0, 4).map((s) => <span key={s} className="chip soft">{s}</span>)}</div>
      {days !== null && <div className="small muted">{days > 0 ? `${days} day${days > 1 ? 's' : ''} left to apply` : 'Closes today'}</div>}
    </Link>
  );
}

export function Field({ label, children, hint }) {
  return <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

export function useLoad(fn, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const load = useCallback(() => {
    setLoading(true);
    return fn().then((d) => { setData(d); setError(''); }).catch((e) => setError(e.message)).finally(() => setLoading(false));
  // eslint-disable-next-line
  }, deps);
  useEffect(() => { load(); }, [load]);
  return { data, error, loading, reload: load, setData };
}
