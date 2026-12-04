import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { Field, Spinner, useLoad, useToast } from '../components/ui';

export default function JobForm() {
  const { id } = useParams(); const nav = useNavigate(); const toast = useToast();
  const [f, setF] = useState({ title: '', description: '', type: 'job', workMode: 'onsite', location: '', salary: '', skills: '', minExperience: 0, eligibility: '', deadline: '', status: 'published' });
  const [busy, setBusy] = useState(false);
  const { loading } = useLoad(async () => {
    if (!id) return;
    const j = await api.get(`/jobs/${id}`);
    setF({ ...j, skills: j.skills.join(', '), deadline: j.deadline ? j.deadline.slice(0, 10) : '' });
  }, [id]);
  if (loading) return <Spinner />;
  const s = (k) => ({ value: f[k] ?? '', onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const save = async (e, status) => {
    e.preventDefault(); setBusy(true);
    try {
      const body = { ...f, status: status || f.status };
      if (id) await api.put(`/jobs/${id}`, body); else await api.post('/jobs', body);
      toast(body.status === 'draft' ? 'Draft saved' : id ? 'Changes saved' : 'Job published'); nav('/employer');
    } catch (er) { toast(er.message, 'err'); if (/company profile/i.test(er.message)) nav('/employer/company'); } finally { setBusy(false); }
  };
  return (
    <form className="stack" onSubmit={(e) => save(e, f.status === 'draft' ? 'published' : undefined)}>
      <h1>{id ? 'Edit listing' : 'Post a job or internship'}</h1>
      <section className="card pad-l">
        <div className="grid2">
          <Field label="Job title"><input required {...s('title')} /></Field>
          <Field label="Type"><select {...s('type')}><option value="job">Job</option><option value="internship">Internship</option></select></Field>
          <Field label="Work mode"><select {...s('workMode')}><option value="onsite">On-site</option><option value="remote">Remote</option><option value="hybrid">Hybrid</option></select></Field>
          <Field label="Location"><input {...s('location')} /></Field>
          <Field label="Salary / stipend"><input placeholder="₹15,000/month or ₹8 LPA" {...s('salary')} /></Field>
          <Field label="Minimum experience (years)"><input type="number" min="0" max="30" {...s('minExperience')} /></Field>
          <Field label="Skills" hint="Separate with commas"><input placeholder="React, Node.js" {...s('skills')} /></Field>
          <Field label="Application deadline"><input type="date" {...s('deadline')} /></Field>
        </div>
        <Field label="Description"><textarea required rows={7} {...s('description')} /></Field>
        <Field label="Eligibility"><textarea rows={3} {...s('eligibility')} /></Field>
        <div className="row gap wrap">
          <button className="btn" disabled={busy}>{id ? (f.status === 'draft' ? 'Publish' : 'Save changes') : 'Publish'}</button>
          <button type="button" className="btn ghost" disabled={busy} onClick={(e) => save(e, 'draft')}>Save as draft</button>
          <button type="button" className="btn ghost" onClick={() => nav('/employer')}>Cancel</button>
        </div>
      </section>
    </form>
  );
}
