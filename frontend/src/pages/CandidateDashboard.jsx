import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { Empty, JobCard, Spinner, StatusBadge, fmt, useLoad } from '../components/ui';

export default function CandidateDashboard() {
  const { user } = useAuth();
  const { data, loading } = useLoad(() => Promise.all([api.get('/candidate/profile'), api.get('/applications/mine'), api.get('/jobs?limit=3')]));
  if (loading || !data) return <Spinner />;
  const [p, apps, jobs] = data;
  const checks = [p.headline, p.about, p.location, p.skills?.length, p.education?.length, p.experience?.length, p.links?.linkedin || p.links?.github, p.resume?.name];
  const pct = Math.round((checks.filter(Boolean).length / checks.length) * 100);
  const count = (s) => apps.filter((a) => a.status === s).length;
  return (
    <>
      <h1>Hi {user.name.split(' ')[0]} 👋</h1>
      <div className="grid4">
        <div className="card stat glow tint-lilac"><b>{apps.length}</b><span>Applications</span></div>
        <div className="card stat glow tint-mint"><b>{count('shortlisted')}</b><span>Shortlisted</span></div>
        <div className="card stat glow tint-peach"><b>{count('interview')}</b><span>Interviews</span></div>
        <div className="card stat glow tint-pink"><b>{count('rejected')}</b><span>Not selected</span></div>
      </div>
      <div className="two-col">
        <div className="card pad-l glow">
          <h2>Your profile is {pct}% complete</h2>
          <div className="progress"><div style={{ width: `${pct}%` }} /></div>
          {!p.resume?.name && <p className="err-text">Upload a resume so you can apply to jobs.</p>}
          <Link className="btn" to="/candidate/profile">{pct < 100 ? 'Complete profile' : 'Edit profile'}</Link>
        </div>
        <div className="card pad-l">
          <h2>Recent applications</h2>
          {!apps.length ? <Empty icon="📬" title="Nothing sent yet"><Link className="btn sm" to="/jobs">Find a job</Link></Empty> :
            apps.slice(0, 4).map((a) => <div key={a._id} className="list-row"><div><b>{a.job?.title}</b><div className="small muted">{a.job?.company?.name} · {fmt(a.appliedAt)}</div></div><StatusBadge s={a.status} /></div>)}
        </div>
      </div>
      <h2>Picked for you</h2>
      <div className="grid3">{jobs.items.map((j) => <JobCard key={j._id} job={j} />)}</div>
    </>
  );
}
