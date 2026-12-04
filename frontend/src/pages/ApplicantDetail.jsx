import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, openPdf } from '../api';
import { Empty, Spinner, StatusBadge, fmt, useLoad, useToast } from '../components/ui';

export default function ApplicantDetail() {
  const { id } = useParams(); const toast = useToast(); const [note, setNote] = useState('');
  const { data, loading, error, reload } = useLoad(() => api.get(`/applications/${id}`), [id]);
  if (loading) return <Spinner />;
  if (error) return <Empty icon="🤷" title={error}><Link className="btn" to="/employer">Back</Link></Empty>;
  const { application: a, profile: p = {} } = data;
  const p0 = p || {};
  const setStatus = async (status) => { try { await api.patch(`/applications/${id}/status`, { status }); toast(`Marked ${status}. Candidate notified.`); reload(); } catch (e) { toast(e.message, 'err'); } };
  const addNote = async (e) => {
    e.preventDefault(); if (!note.trim()) return;
    try { await api.post(`/applications/${id}/notes`, { text: note }); setNote(''); toast('Note added'); reload(); } catch (er) { toast(er.message, 'err'); }
  };
  return (
    <>
      <Link to={`/employer/jobs/${a.job._id}/applicants`} className="muted">← Applicants</Link>
      <div className="layout-side wide-main">
        <div className="stack">
          <section className="card pad-l">
            <div className="row between wrap"><div><h1 className="tight">{a.candidate.name}</h1><div className="muted">{p0.headline}</div><div className="small muted">{a.candidate.email}{p0.phone && ` · ${p0.phone}`}{p0.location && ` · ${p0.location}`}</div></div><StatusBadge s={a.status} /></div>
            {p0.about && <p className="prewrap">{p0.about}</p>}
            <div className="chips">{(p0.skills || []).map((s) => <span key={s} className="chip soft">{s}</span>)}</div>
            <div className="row gap wrap">{['github', 'linkedin', 'portfolio'].map((k) => p0.links?.[k] && <a key={k} className="btn ghost sm" href={p0.links[k]} target="_blank" rel="noreferrer">{k}</a>)}</div>
          </section>
          {a.coverLetter && <section className="card pad-l"><h3>Cover note</h3><p className="prewrap">{a.coverLetter}</p></section>}
          {!!p0.education?.length && <section className="card pad-l"><h3>Education</h3>{p0.education.map((e, i) => <div key={i} className="list-row"><b>{e.degree}</b><span className="muted">{e.school} {e.year}</span></div>)}</section>}
          {!!p0.experience?.length && <section className="card pad-l"><h3>Experience</h3>{p0.experience.map((e, i) => <div key={i} className="list-row col"><b>{e.role} · {e.company}</b><span className="small muted">{e.duration}</span><span>{e.description}</span></div>)}</section>}
        </div>
        <aside className="stack sticky">
          <div className="card pad-l"><h3>For {a.job.title}</h3><p className="small muted">Applied {fmt(a.appliedAt)}</p>
            <button className="btn block" onClick={() => openPdf(`/applications/${id}/resume`).catch((e) => toast(e.message, 'err'))}>Open resume (PDF)</button>
            <div className="stack-s">
              <button className="btn mint block" disabled={a.status === 'shortlisted'} onClick={() => setStatus('shortlisted')}>Shortlist</button>
              <button className="btn peach block" disabled={a.status === 'interview'} onClick={() => setStatus('interview')}>Mark interview</button>
              <button className="btn danger block" disabled={a.status === 'rejected'} onClick={() => setStatus('rejected')}>Reject</button>
            </div></div>
          <div className="card pad-l"><h3>Private notes</h3>
            {a.notes.map((n) => <div key={n._id} className="note"><p>{n.text}</p><small className="muted">{fmt(n.at)}</small></div>)}
            <form onSubmit={addNote}><textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Only you can see this" /><button className="btn ghost block">Add note</button></form></div>
        </aside>
      </div>
    </>
  );
}
