import { Link } from 'react-router-dom';
import { api, openPdf } from '../api';
import { Avatar, Empty, Spinner, StatusBadge, fmt, useLoad, useToast } from '../components/ui';

const steps = ['applied', 'shortlisted', 'interview'];

export default function MyApplications() {
  const toast = useToast();
  const { data, loading, reload } = useLoad(() => api.get('/applications/mine'));
  if (loading) return <Spinner />;
  const withdraw = async (id) => {
    if (!window.confirm('Withdraw this application?')) return;
    try { await api.del(`/applications/${id}`); toast('Application withdrawn'); reload(); } catch (e) { toast(e.message, 'err'); }
  };
  return (
    <>
      <h1>My applications</h1>
      {!data.length ? <Empty icon="📬" title="You haven't applied yet"><Link className="btn" to="/jobs">Browse jobs</Link></Empty> : (
        <div className="stack">{data.map((a) => (
          <div key={a._id} className="card pad-l glow">
            <div className="row between wrap gap">
              <div className="row gap"><Avatar name={a.job?.company?.name} src={a.job?.company?.logo} />
                <div><Link to={`/jobs/${a.job?._id}`}><h3 className="tight">{a.job?.title}</h3></Link><div className="muted small">{a.job?.company?.name} · applied {fmt(a.appliedAt)}</div></div></div>
              <StatusBadge s={a.status} />
            </div>
            {a.status === 'rejected' ? <p className="muted">The recruiter chose to move forward with other candidates. Keep going, the right role is out there.</p> : (
              <div className="tracker">{steps.map((s, i) => <div key={s} className={`tstep ${steps.indexOf(a.status) >= i ? 'done' : ''}`}><i />{s}</div>)}</div>)}
            <div className="row gap">
              <button className="btn ghost sm" onClick={() => openPdf(`/applications/${a._id}/resume`).catch((e) => toast(e.message, 'err'))}>View submitted resume</button>
              <button className="btn danger sm" onClick={() => withdraw(a._id)}>Withdraw</button>
            </div>
          </div>))}</div>)}
    </>
  );
}
