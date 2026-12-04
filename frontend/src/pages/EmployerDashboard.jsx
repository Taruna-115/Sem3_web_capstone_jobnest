import { Link } from 'react-router-dom';
import { api } from '../api';
import { Empty, Spinner, StatusBadge, fmt, useLoad, useToast } from '../components/ui';

export default function EmployerDashboard() {
  const toast = useToast();
  const { data, loading, reload } = useLoad(() => api.get('/jobs/mine/list'));
  if (loading) return <Spinner />;
  const { company, jobs, stats } = data;
  if (!company) return <Empty icon="🏢" title="Set up your company first"><p className="muted">Candidates want to know who they're applying to.</p><Link className="btn" to="/employer/company">Create company profile</Link></Empty>;

  const toggle = async (j) => {
    try { await api.put(`/jobs/${j._id}`, { ...j, status: j.status === 'published' ? 'closed' : 'published' }); toast(j.status === 'published' ? 'Listing closed' : 'Listing published'); reload(); } catch (e) { toast(e.message, 'err'); }
  };
  const del = async (j) => {
    if (!window.confirm(`Delete "${j.title}" and its applications?`)) return;
    try { await api.del(`/jobs/${j._id}`); toast('Listing deleted'); reload(); } catch (e) { toast(e.message, 'err'); }
  };
  return (
    <>
      <div className="row between wrap"><div><h1 className="tight">{company.name}</h1><StatusBadge s={company.verificationStatus === 'verified' ? 'shortlisted' : company.verificationStatus === 'rejected' ? 'rejected' : 'applied'} />
        <span className="small muted ml">{company.verificationStatus === 'pending' ? 'Waiting for admin verification' : `Company ${company.verificationStatus}`}</span></div>
        <Link className="btn" to="/employer/jobs/new">Post a job</Link></div>
      <div className="grid4">
        {[['Live listings', stats.live, 'lilac'], ['Applicants', stats.applicants, 'mint'], ['Shortlisted', stats.shortlisted, 'peach'], ['Interviews', stats.interview, 'pink']].map(([l, n, c]) => (
          <div key={l} className={`card stat glow tint-${c}`}><b>{n}</b><span>{l}</span></div>))}
      </div>
      <h2>Your listings</h2>
      {!jobs.length ? <Empty icon="📝" title="No listings yet"><Link className="btn" to="/employer/jobs/new">Post your first job</Link></Empty> : (
        <div className="stack">{jobs.map((j) => (
          <div key={j._id} className="card pad glow">
            <div className="row between wrap gap">
              <div><Link to={`/jobs/${j._id}`}><h3 className="tight">{j.title}</h3></Link>
                <div className="chips"><span className={`chip ${j.type}`}>{j.type}</span><span className="chip">{j.workMode}</span><span className={`chip st-${j.status}`}>{j.status}</span><span className="chip soft">Deadline {fmt(j.deadline)}</span></div></div>
              <div className="row gap wrap">
                <Link className="btn sm" to={`/employer/jobs/${j._id}/applicants`}>Applicants ({j.applicants})</Link>
                <Link className="btn ghost sm" to={`/employer/jobs/${j._id}/edit`}>Edit</Link>
                {j.status !== 'removed' && <button className="btn ghost sm" onClick={() => toggle(j)}>{j.status === 'published' ? 'Close' : 'Publish'}</button>}
                <button className="btn danger sm" onClick={() => del(j)}>Delete</button>
              </div>
            </div>
          </div>))}</div>)}
    </>
  );
}
