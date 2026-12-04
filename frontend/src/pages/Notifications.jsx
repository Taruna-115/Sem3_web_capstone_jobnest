import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { Empty, Field, Spinner, fmt, useLoad, useToast } from '../components/ui';

export default function Notifications() {
  const [tab, setTab] = useState('inbox');
  return (
    <>
      <h1>Notifications & settings</h1>
      <div className="tabs">{[['inbox', 'Notifications'], ['settings', 'Settings']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'inbox' ? <Inbox /> : <Settings />}
    </>
  );
}

function Inbox() {
  const nav = useNavigate(); const toast = useToast();
  const { data, loading, reload } = useLoad(() => api.get('/notifications'));
  const ping = () => window.dispatchEvent(new Event('jn-notif'));
  if (loading) return <Spinner />;
  const open = async (n) => { if (!n.readAt) { await api.patch(`/notifications/${n._id}/read`); ping(); } if (n.link) nav(n.link); else reload(); };
  return !data.items.length ? <Empty icon="🔕" title="You're all caught up"><p className="muted">Status updates will show up here.</p></Empty> : (
    <>
      <button className="btn ghost sm" onClick={async () => { await api.patch('/notifications/read-all'); ping(); toast('All marked as read'); reload(); }}>Mark all as read</button>
      <div className="stack">{data.items.map((n) => (
        <div key={n._id} className={`card pad notif ${n.readAt ? '' : 'unread'}`}>
          <button className="notif-main" onClick={() => open(n)}><b>{n.message}</b><small className="muted">{fmt(n.createdAt)}</small></button>
          <button className="btn ghost sm" aria-label="Dismiss" onClick={async () => { await api.del(`/notifications/${n._id}`); ping(); reload(); }}>✕</button>
        </div>))}</div>
    </>
  );
}

function Settings() {
  const { user, setUser } = useAuth(); const toast = useToast();
  const [name, setName] = useState(user.name); const [pw, setPw] = useState({ current: '', next: '' });
  const saveName = async (e) => { e.preventDefault(); try { const d = await api.put('/auth/name', { name }); setUser(d.user); toast('Name updated'); } catch (er) { toast(er.message, 'err'); } };
  const savePw = async (e) => { e.preventDefault(); try { await api.put('/auth/password', pw); setPw({ current: '', next: '' }); toast('Password updated'); } catch (er) { toast(er.message, 'err'); } };
  return (
    <div className="two-col">
      <form className="card pad-l" onSubmit={saveName}><h2>Account</h2><p className="muted">{user.email} · {user.role}</p><Field label="Display name"><input value={name} onChange={(e) => setName(e.target.value)} required /></Field><button className="btn">Save name</button></form>
      <form className="card pad-l" onSubmit={savePw}><h2>Change password</h2>
        <Field label="Current password"><input type="password" required value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></Field>
        <Field label="New password" hint="At least 8 characters"><input type="password" required minLength={8} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></Field>
        <button className="btn">Update password</button></form>
    </div>
  );
}
