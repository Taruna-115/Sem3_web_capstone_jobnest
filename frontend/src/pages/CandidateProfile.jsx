import { useRef, useState } from 'react';
import { api, openPdf } from '../api';
import { Field, Spinner, fmt, useLoad, useToast } from '../components/ui';

export default function CandidateProfile() {
  const toast = useToast(); const fileRef = useRef();
  const [f, setF] = useState(null); const [resume, setResume] = useState(null); const [busy, setBusy] = useState(false);
  const { loading } = useLoad(async () => {
    const p = await api.get('/candidate/profile');
    setF({ headline: p.headline || '', phone: p.phone || '', location: p.location || '', about: p.about || '', skills: (p.skills || []).join(', '),
      education: p.education?.length ? p.education : [{ school: '', degree: '', year: '' }],
      experience: p.experience?.length ? p.experience : [], links: { github: '', linkedin: '', portfolio: '', ...p.links } });
    setResume(p.resume?.name ? p.resume : null);
  });
  if (loading || !f) return <Spinner />;

  const set = (k, v) => setF({ ...f, [k]: v });
  const setItem = (k, i, key, v) => set(k, f[k].map((x, j) => (j === i ? { ...x, [key]: v } : x)));
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api.put('/candidate/profile', f); toast('Profile saved'); } catch (err) { toast(err.message, 'err'); } finally { setBusy(false); }
  };
  const upload = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    if (file.type !== 'application/pdf') return toast('Please choose a PDF', 'err');
    if (file.size > 2 * 1024 * 1024) return toast('PDF must be under 2 MB', 'err');
    const fd = new FormData(); fd.append('resume', file);
    try { const p = await api.post('/candidate/resume', fd); setResume(p.resume); toast('Resume uploaded'); } catch (err) { toast(err.message, 'err'); }
    e.target.value = '';
  };
  const removeResume = async () => { try { await api.del('/candidate/resume'); setResume(null); toast('Resume removed'); } catch (err) { toast(err.message, 'err'); } };

  return (
    <form onSubmit={save} className="stack">
      <div className="row between wrap"><h1>My profile & resume</h1><button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button></div>

      <section className="card pad-l glow">
        <h2>Resume</h2>
        {resume ? (
          <div className="row between wrap gap"><div><b>📄 {resume.name}</b><div className="small muted">Uploaded {fmt(resume.uploadedAt)} · {Math.round(resume.size / 1024)} KB</div></div>
            <div className="row gap"><button type="button" className="btn ghost sm" onClick={() => openPdf('/candidate/resume').catch((er) => toast(er.message, 'err'))}>View</button>
              <button type="button" className="btn ghost sm" onClick={() => fileRef.current.click()}>Replace</button>
              <button type="button" className="btn danger sm" onClick={removeResume}>Remove</button></div></div>
        ) : (
          <button type="button" className="drop" onClick={() => fileRef.current.click()}><span>⬆️</span><b>Upload your resume</b><small>PDF only, up to 2 MB</small></button>
        )}
        <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={upload} />
      </section>

      <section className="card pad-l"><h2>About you</h2>
        <div className="grid2">
          <Field label="Headline"><input value={f.headline} onChange={(e) => set('headline', e.target.value)} placeholder="Final-year CS student" /></Field>
          <Field label="Location"><input value={f.location} onChange={(e) => set('location', e.target.value)} /></Field>
          <Field label="Phone"><input value={f.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
          <Field label="Skills" hint="Separate with commas"><input value={f.skills} onChange={(e) => set('skills', e.target.value)} placeholder="React, Node.js, SQL" /></Field>
        </div>
        <Field label="Summary"><textarea rows={4} value={f.about} onChange={(e) => set('about', e.target.value)} /></Field>
      </section>

      <section className="card pad-l"><div className="row between"><h2>Education</h2><button type="button" className="btn ghost sm" onClick={() => set('education', [...f.education, { school: '', degree: '', year: '' }])}>Add</button></div>
        {f.education.map((x, i) => (
          <div key={i} className="grid4 item-row">
            <Field label="School"><input value={x.school || ''} onChange={(e) => setItem('education', i, 'school', e.target.value)} /></Field>
            <Field label="Degree"><input value={x.degree || ''} onChange={(e) => setItem('education', i, 'degree', e.target.value)} /></Field>
            <Field label="Year"><input value={x.year || ''} onChange={(e) => setItem('education', i, 'year', e.target.value)} /></Field>
            <button type="button" className="btn danger sm self-end" onClick={() => set('education', f.education.filter((_, j) => j !== i))}>Remove</button>
          </div>))}
      </section>

      <section className="card pad-l"><div className="row between"><h2>Experience</h2><button type="button" className="btn ghost sm" onClick={() => set('experience', [...f.experience, { company: '', role: '', duration: '', description: '' }])}>Add</button></div>
        {!f.experience.length && <p className="muted">No experience yet? Internships and projects count too.</p>}
        {f.experience.map((x, i) => (
          <div key={i} className="item-row">
            <div className="grid3">
              <Field label="Company / project"><input value={x.company || ''} onChange={(e) => setItem('experience', i, 'company', e.target.value)} /></Field>
              <Field label="Role"><input value={x.role || ''} onChange={(e) => setItem('experience', i, 'role', e.target.value)} /></Field>
              <Field label="Duration"><input value={x.duration || ''} onChange={(e) => setItem('experience', i, 'duration', e.target.value)} placeholder="Jun 2025 – Aug 2025" /></Field>
            </div>
            <Field label="What you did"><textarea rows={2} value={x.description || ''} onChange={(e) => setItem('experience', i, 'description', e.target.value)} /></Field>
            <button type="button" className="btn danger sm" onClick={() => set('experience', f.experience.filter((_, j) => j !== i))}>Remove</button>
          </div>))}
      </section>

      <section className="card pad-l"><h2>Links</h2>
        <div className="grid3">
          {['github', 'linkedin', 'portfolio'].map((k) => <Field key={k} label={k[0].toUpperCase() + k.slice(1)}><input type="url" value={f.links[k] || ''} onChange={(e) => set('links', { ...f.links, [k]: e.target.value })} placeholder="https://" /></Field>)}
        </div>
      </section>
    </form>
  );
}
