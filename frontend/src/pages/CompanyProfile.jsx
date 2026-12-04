import { useState } from 'react';
import { api } from '../api';
import { Avatar, Field, Spinner, StatusBadge, useLoad, useToast } from '../components/ui';
import { useAuth } from '../auth';

export default function CompanyProfile() {
  const toast = useToast(); const { user } = useAuth();
  const [f, setF] = useState(null); const [status, setStatus] = useState(null); const [busy, setBusy] = useState(false);
  const { loading } = useLoad(async () => {
    const c = await api.get('/company/mine');
    setStatus(c?.verificationStatus || null);
    setF({ name: '', description: '', website: '', logo: '', location: '', industry: '', size: '', recruiterName: user.name, recruiterPhone: '', ...(c || {}) });
  });
  if (loading || !f) return <Spinner />;
  const s = (k) => ({ value: f[k] || '', onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const c = await api.put('/company/mine', f); setStatus(c.verificationStatus); toast('Company saved'); } catch (er) { toast(er.message, 'err'); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={save} className="stack">
      <div className="row between wrap"><div className="row gap"><Avatar name={f.name || 'C'} src={f.logo} size={64} /><div><h1 className="tight">Company profile</h1>
        {status && <StatusBadge s={status === 'verified' ? 'shortlisted' : status === 'rejected' ? 'rejected' : 'applied'} />} <span className="small muted">{status ? `Verification: ${status}` : 'Not created yet'}</span></div></div>
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save company'}</button></div>
      <section className="card pad-l"><h2>About the company</h2>
        <div className="grid2">
          <Field label="Company name"><input required {...s('name')} /></Field>
          <Field label="Website"><input type="url" placeholder="https://" {...s('website')} /></Field>
          <Field label="Logo URL" hint="Link to an image of your logo"><input type="url" placeholder="https://" {...s('logo')} /></Field>
          <Field label="Location"><input {...s('location')} /></Field>
          <Field label="Industry"><input {...s('industry')} /></Field>
          <Field label="Company size"><select {...s('size')}><option value="">Select</option><option>1-10</option><option>11-50</option><option>51-200</option><option>201-1000</option><option>1000+</option></select></Field>
        </div>
        <Field label="Description"><textarea rows={5} {...s('description')} /></Field>
      </section>
      <section className="card pad-l"><h2>Recruiter details</h2>
        <div className="grid2"><Field label="Recruiter name"><input {...s('recruiterName')} /></Field><Field label="Phone"><input {...s('recruiterPhone')} /></Field></div>
      </section>
    </form>
  );
}
