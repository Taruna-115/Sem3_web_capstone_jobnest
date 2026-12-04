import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { Avatar, Spinner, StatusBadge, fmt, useLoad, useToast } from '../components/ui';

export default function JobDetail() {
  const { id } = useParams(); const { user } = useAuth(); const toast = useToast();
  const { data: job, loading, error } = useLoad(() => api.get(`/jobs/${id}`), [id]);
  const mine = useLoad(() => (user?.role === 'candidate' ? api.get('/applications/mine') : Promise.resolve([])), [user?.id]);
  const [cover, setCover] = useState(''); const [busy, setBusy] = useState(false);
  const existing = mine.data?.find((a) => a.job?._id === id);
  const [justApplied, setJustApplied] = useState(false);

  const apply = async () => {
    setBusy(true);
    try { await api.post('/applications', { jobId: id, coverLetter: cover }); toast('Application sent! Good luck 🍀'); setJustApplied(true); mine.reload(); }
    catch (e) { toast(e.message, 'err'); } finally { setBusy(false); }
  };
  const report = async () => {
    const reason = window.prompt('What is wrong with this listing?');
    if (!reason) return;
    try { toast((await api.post(`/jobs/${id}/report`, { reason })).message); } catch (e) { toast(e.message, 'err'); }
  };

  if (loading) return <Spinner />;
  if (error) return <div className="empty"><h2>{error}</h2><Link className="btn" to="/jobs">Back to jobs</Link></div>;
  const c = job.company || {};
  const closed = job.status !== 'published' || (job.deadline && new Date(job.deadline) < new Date());

  return (
    <div className="layout-side wide-main">
      <article className="card pad-l">
        <div className="row gap">
          <Avatar name={c.name} src={c.logo} size={64} />
          <div><h1 className="tight">{job.title}</h1>
            <span className="muted">{c.name}</span>
            {c.verificationStatus === 'verified' && <span className="badge st-shortlisted ml">Verified</span>}</div>
        </div>
        <div className="chips big"><span className={`chip ${job.type}`}>{job.type}</span><span className="chip">{job.workMode}</span>{job.location && <span className="chip">📍 {job.location}</span>}
          {job.salary && <span className="chip">💰 {job.salary}</span>}<span className="chip">🎯 {job.minExperience ? `${job.minExperience}+ yrs` : 'Fresher friendly'}</span></div>
        <h3>About the role</h3><p className="prewrap">{job.description}</p>
        {job.eligibility && <><h3>Eligibility</h3><p className="prewrap">{job.eligibility}</p></>}
        <h3>Skills</h3><div className="chips">{job.skills.map((s) => <span key={s} className="chip soft">{s}</span>)}</div>
        {c.description && <><h3>About {c.name}</h3><p className="prewrap">{c.description}</p>{c.website && <a href={c.website} target="_blank" rel="noreferrer">{c.website}</a>}</>}
      </article>

      <aside className="card sticky pad-l">
        <div className="muted small">Apply before</div><h3 className="tight">{fmt(job.deadline)}</h3>
        {!user ? <><p className="muted">Log in as a candidate to apply.</p><Link className="btn block" to="/login" state={{ from: `/jobs/${id}` }}>Log in to apply</Link></>
          : user.role !== 'candidate' ? <p className="muted">Only candidate accounts can apply.</p>
          : existing || justApplied ? (
            <div className="applied-box"><p>You applied to this job.</p>{existing && <StatusBadge s={existing.status} />}<Link className="btn ghost block" to="/candidate/applications">Track application</Link></div>
          ) : closed ? <p className="err-text">This job is closed.</p> : (
            <>
              <label className="field"><span>Cover note (optional)</span><textarea rows={5} value={cover} onChange={(e) => setCover(e.target.value)} placeholder="Tell them why you're a great fit" /></label>
              <p className="small muted">Your current profile resume will be attached.</p>
              <button className="btn block" onClick={apply} disabled={busy}>{busy ? 'Sending…' : 'Apply now'}</button>
              <button className="link-btn" onClick={report}>Report this listing</button>
            </>
          )}
      </aside>
    </div>
  );
}
