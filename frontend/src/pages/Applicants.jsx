import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, openPdf } from '../api';
import { Empty, Spinner, StatusBadge, fmt, useLoad, useToast } from '../components/ui';

const TABS = ['all', 'applied', 'shortlisted', 'interview', 'rejected'];

export default function Applicants() {
  const { id } = useParams(); const toast = useToast(); const [tab, setTab] = useState('all');
  const { data, loading, error, reload } = useLoad(() => api.get(`/applications/job/${id}${tab !== 'all' ? `?status=${tab}` : ''}`), [id, tab]);
  const setStatus = async (a, status) => {
    try { await api.patch(`/applications/${a._id}/status`, { status }); toast(`${a.candidate.name} marked ${status}`); reload(); } catch (e) { toast(e.message, 'err'); }
  };
  if (error) return <Empty icon="🤷" title={error}><Link className="btn" to="/employer">Back</Link></Empty>;
  return (
    <>
      <Link to="/employer" className="muted">← Dashboard</Link>
      <h1>Applicants{data && <span className="muted"> · {data.job.title}</span>}</h1>
      <div className="tabs">{TABS.map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
      {loading ? <Spinner /> : !data.applications.length ? <Empty icon="🫥" title="No applicants here yet" /> : (
        <div className="stack">{data.applications.map((a) => (
          <div key={a._id} className="card pad glow">
            <div className="row between wrap gap">
              <div><Link to={`/employer/applications/${a._id}`}><h3 className="tight">{a.candidate.name}</h3></Link>
                <div className="muted small">{a.profile.headline || a.candidate.email} · applied {fmt(a.appliedAt)}</div>
                <div className="chips">{(a.profile.skills || []).slice(0, 5).map((s) => <span key={s} className="chip soft">{s}</span>)}</div></div>
              <StatusBadge s={a.status} />
            </div>
            <div className="row gap wrap">
              <Link className="btn sm" to={`/employer/applications/${a._id}`}>View profile</Link>
              <button className="btn ghost sm" onClick={() => openPdf(`/applications/${a._id}/resume`).catch((e) => toast(e.message, 'err'))}>Resume</button>
              <button className="btn mint sm" disabled={a.status === 'shortlisted'} onClick={() => setStatus(a, 'shortlisted')}>Shortlist</button>
              <button className="btn peach sm" disabled={a.status === 'interview'} onClick={() => setStatus(a, 'interview')}>Interview</button>
              <button className="btn danger sm" disabled={a.status === 'rejected'} onClick={() => setStatus(a, 'rejected')}>Reject</button>
            </div>
          </div>))}</div>)}
    </>
  );
}
