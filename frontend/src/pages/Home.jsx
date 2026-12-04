import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth, homeFor } from '../auth';
import { JobCard, Spinner, useLoad } from '../components/ui';

const cats = [
  ['🎓', 'Internships', '/jobs?type=internship', 'Start your career with real projects', 'peach'],
  ['🏡', 'Remote work', '/jobs?workMode=remote', 'Work from wherever you feel best', 'mint'],
  ['💻', 'Engineering', '/jobs?q=developer', 'Frontend, backend and everything between', 'lilac'],
  ['🎨', 'Design', '/jobs?q=design', 'UI, UX and brand roles', 'pink'],
];

export default function Home() {
  const [q, setQ] = useState(''); const nav = useNavigate(); const { user } = useAuth();
  const { data, loading } = useLoad(() => api.get('/jobs?limit=6'));
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <span className="pill">✨ {data ? `${data.total} openings` : 'Fresh openings'} waiting for you</span>
          <h1>Find the work that feels like you.</h1>
          <p>Jobs and internships from friendly companies. Build one profile, apply in a click and follow every step of your application.</p>
          <form className="search-bar" onSubmit={(e) => { e.preventDefault(); nav(`/jobs?q=${encodeURIComponent(q)}`); }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search roles, skills or companies" aria-label="Search" />
            <button className="btn">Search</button>
          </form>
          <div className="row gap wrap">
            {user ? <Link className="btn ghost" to={homeFor(user)}>Go to my dashboard</Link> : (
              <><Link className="btn ghost" to="/register">I'm a candidate</Link><Link className="btn ghost" to="/register?role=employer">I'm hiring</Link></>
            )}
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="float f1 card glow"><span>🎉</span><b>Application shortlisted</b><small>Pastel Labs · just now</small></div>
          <div className="float f2 card glow"><span>📄</span><b>Resume uploaded</b><small>Ready to apply anywhere</small></div>
          <div className="float f3 card glow"><span>💬</span><b>Interview scheduled</b><small>Tomorrow, 11:00</small></div>
        </div>
      </section>

      <section>
        <h2>Explore by what you love</h2>
        <div className="grid4">
          {cats.map(([i, t, to, d, c]) => (
            <Link key={t} to={to} className={`card cat glow tint-${c}`}><span className="cat-i">{i}</span><h3>{t}</h3><p>{d}</p></Link>
          ))}
        </div>
      </section>

      <section>
        <div className="row between"><h2>Latest openings</h2><Link to="/jobs" className="btn ghost sm">See all jobs</Link></div>
        {loading ? <Spinner /> : <div className="grid3">{data?.items.map((j) => <JobCard key={j._id} job={j} />)}</div>}
        {!loading && !data?.items.length && <p className="muted">No openings yet. Check back soon!</p>}
      </section>

      <section className="two-col">
        <div className="card glow tint-lilac pad-l"><h2>For candidates</h2>
          <ol className="steps"><li>Create your profile and upload your resume</li><li>Search and filter openings that match your skills</li><li>Apply, then track every status change</li></ol>
          <Link className="btn" to="/register">Create candidate profile</Link></div>
        <div className="card glow tint-peach pad-l"><h2>For employers</h2>
          <ol className="steps"><li>Set up your company profile</li><li>Publish jobs and internships</li><li>Review applicants, shortlist and schedule interviews</li></ol>
          <Link className="btn" to="/register?role=employer">Start hiring</Link></div>
      </section>
    </>
  );
}
