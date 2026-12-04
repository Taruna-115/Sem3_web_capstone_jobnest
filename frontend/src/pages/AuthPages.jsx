import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth, homeFor } from '../auth';
import { Field, useToast } from '../components/ui';

export function Login() {
  const { login } = useAuth(); const nav = useNavigate(); const loc = useLocation(); const toast = useToast();
  const [f, setF] = useState({ email: '', password: '' }); const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const d = await api.post('/auth/login', f); login(d); toast(`Welcome back, ${d.user.name.split(' ')[0]}!`); nav(loc.state?.from || homeFor(d.user)); }
    catch (err) { toast(err.message, 'err'); } finally { setBusy(false); }
  };
  return (
    <div className="auth card">
      <h1>Welcome back</h1><p className="muted">Log in to pick up where you left off.</p>
      <form onSubmit={submit}>
        <Field label="Email"><input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Password"><input type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
        <button className="btn block" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="muted center">New here? <Link to="/register">Create an account</Link></p>
    </div>
  );
}

export function Register() {
  const { login } = useAuth(); const nav = useNavigate(); const toast = useToast();
  const [sp] = useSearchParams();
  const [f, setF] = useState({ name: '', email: '', password: '', role: sp.get('role') === 'employer' ? 'employer' : 'candidate' });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const d = await api.post('/auth/register', f); login(d); toast('Account created!'); nav(d.user.role === 'employer' ? '/employer/company' : '/candidate/profile'); }
    catch (err) { toast(err.message, 'err'); } finally { setBusy(false); }
  };
  return (
    <div className="auth card">
      <h1>Create your account</h1><p className="muted">Choose how you'll use JobNest.</p>
      <div className="role-pick">
        {[['candidate', '🎓', 'I\'m looking for work', 'Students & professionals'], ['employer', '🏢', 'I\'m hiring', 'Recruiters & companies']].map(([v, i, t, s]) => (
          <button type="button" key={v} className={`role ${f.role === v ? 'on' : ''}`} onClick={() => setF({ ...f, role: v })}>
            <span>{i}</span><b>{t}</b><small>{s}</small>
          </button>
        ))}
      </div>
      <form onSubmit={submit}>
        <Field label="Full name"><input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Email"><input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Password" hint="At least 8 characters"><input type="password" required minLength={8} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
        <button className="btn block" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
      </form>
      <p className="muted center">Already registered? <Link to="/login">Log in</Link></p>
    </div>
  );
}
