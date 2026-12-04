import { useState } from 'react';
import { api } from '../api';
import { Empty, Spinner, StatusBadge, fmt, useLoad, useToast } from '../components/ui';

export default function Admin() {
  const toast = useToast(); const [tab, setTab] = useState('overview');
  const path = { overview: '/admin/stats', companies: '/admin/companies', users: '/admin/users', reports: '/admin/reports' }[tab];
  const { data, loading, reload } = useLoad(() => api.get(path), [tab]);
  const act = async (fn, msg) => { try { await fn(); toast(msg); reload(); } catch (e) { toast(e.message, 'err'); } };
  const vstat = (s) => (s === 'verified' ? 'shortlisted' : s === 'rejected' ? 'rejected' : 'applied');
  return (
    <>
      <h1>Admin dashboard</h1>
      <div className="tabs">{['overview', 'companies', 'users', 'reports'].map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
      {loading || !data ? <Spinner /> : tab === 'overview' ? (
        <div className="grid4">{[['Candidates', data.candidates, 'lilac'], ['Employers', data.employers, 'mint'], ['Companies', data.companies, 'peach'], ['Awaiting verification', data.pending, 'pink'], ['Live jobs', data.jobs, 'lilac'], ['Applications', data.applications, 'mint'], ['Reported listings', data.reported, 'pink']]
          .map(([l, n, c]) => <div key={l} className={`card stat glow tint-${c}`}><b>{n}</b><span>{l}</span></div>)}</div>
      ) : tab === 'companies' ? (
        !data.length ? <Empty title="No companies yet" /> : <div className="stack">{data.map((c) => (
          <div key={c._id} className="card pad glow row between wrap gap">
            <div><h3 className="tight">{c.name}</h3><div className="small muted">{c.owner?.name} · {c.owner?.email} · {c.website}</div></div>
            <div className="row gap wrap"><StatusBadge s={vstat(c.verificationStatus)} /><span className="small muted">{c.verificationStatus}</span>
              <button className="btn mint sm" disabled={c.verificationStatus === 'verified'} onClick={() => act(() => api.patch(`/admin/companies/${c._id}/verify`, { status: 'verified' }), 'Company verified')}>Verify</button>
              <button className="btn danger sm" disabled={c.verificationStatus === 'rejected'} onClick={() => act(() => api.patch(`/admin/companies/${c._id}/verify`, { status: 'rejected' }), 'Company rejected')}>Reject</button></div>
          </div>))}</div>
      ) : tab === 'users' ? (
        <div className="stack">{data.map((u) => (
          <div key={u._id} className="card pad row between wrap gap"><div><b>{u.name}</b> <span className="chip soft">{u.role}</span><div className="small muted">{u.email} · joined {fmt(u.createdAt)}</div></div>
            <button className={`btn sm ${u.active ? 'danger' : 'mint'}`} onClick={() => act(() => api.patch(`/admin/users/${u._id}/toggle`), u.active ? 'User suspended' : 'User reactivated')}>{u.active ? 'Suspend' : 'Reactivate'}</button></div>))}</div>
      ) : !data.length ? <Empty icon="🎈" title="No reported listings" /> : (
        <div className="stack">{data.map((j) => (
          <div key={j._id} className="card pad glow"><div className="row between wrap gap"><div><h3 className="tight">{j.title}</h3><div className="small muted">{j.company?.name} · {j.reports.length} report(s)</div></div>
            <div className="row gap"><button className="btn ghost sm" onClick={() => act(() => api.patch(`/admin/jobs/${j._id}/dismiss`), 'Reports dismissed')}>Dismiss</button>
              <button className="btn danger sm" onClick={() => act(() => api.patch(`/admin/jobs/${j._id}/remove`), 'Listing removed')}>Remove listing</button></div></div>
            {j.reports.map((r, i) => <p key={i} className="small muted">“{r.reason}” — {r.user?.name}</p>)}</div>))}</div>
      )}
    </>
  );
}
