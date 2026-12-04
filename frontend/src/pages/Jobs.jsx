import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { Empty, JobCard, Spinner, useLoad } from '../components/ui';

export default function Jobs() {
  const [sp, setSp] = useSearchParams();
  const get = (k) => sp.get(k) || '';
  const [q, setQ] = useState(get('q')); const [loc, setLoc] = useState(get('location'));
  useEffect(() => { setQ(get('q')); setLoc(get('location')); }, [sp.get('q'), sp.get('location')]); // eslint-disable-line
  const qs = sp.toString();
  const { data, loading, error } = useLoad(() => api.get(`/jobs?${qs}`), [qs]);
  const { data: allSkills } = useLoad(() => api.get('/jobs/meta/skills'));
  const selSkills = get('skills').split(',').filter(Boolean);

  const set = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); if (k !== 'page') n.delete('page'); setSp(n); };
  const toggleSkill = (s) => set('skills', (selSkills.includes(s) ? selSkills.filter((x) => x !== s) : [...selSkills, s]).join(','));
  const page = Number(get('page') || 1);

  return (
    <>
      <h1>Browse jobs & internships</h1>
      <form className="search-bar wide" onSubmit={(e) => { e.preventDefault(); const n = new URLSearchParams(sp); q ? n.set('q', q) : n.delete('q'); loc ? n.set('location', loc) : n.delete('location'); n.delete('page'); setSp(n); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Keyword, title or skill" aria-label="Keyword" />
        <input value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="Location" aria-label="Location" />
        <button className="btn">Search</button>
      </form>
      <div className="layout-side">
        <aside className="card filters">
          <h3>Filters</h3>
          <label className="field"><span>Type</span><select value={get('type')} onChange={(e) => set('type', e.target.value)}><option value="">All</option><option value="job">Jobs</option><option value="internship">Internships</option></select></label>
          <label className="field"><span>Work mode</span><select value={get('workMode')} onChange={(e) => set('workMode', e.target.value)}><option value="">Any</option><option value="remote">Remote</option><option value="onsite">On-site</option><option value="hybrid">Hybrid</option></select></label>
          <label className="field"><span>My experience</span><select value={get('experience')} onChange={(e) => set('experience', e.target.value)}><option value="">Any</option><option value="0">Fresher</option><option value="1">1 year</option><option value="2">2 years</option><option value="3">3 years</option><option value="5">5+ years</option></select></label>
          <div className="field"><span>Skills</span><div className="chips">{(allSkills || []).map((s) => <button key={s} type="button" className={`chip pick ${selSkills.includes(s) ? 'on' : ''}`} onClick={() => toggleSkill(s)}>{s}</button>)}</div></div>
          <button className="btn ghost block" onClick={() => setSp({})}>Clear filters</button>
        </aside>
        <div>
          {loading ? <Spinner /> : error ? <p className="err-text">{error}</p> : !data.items.length ? (
            <Empty icon="🔍" title="No matches yet"><p className="muted">Try fewer filters or a different keyword.</p></Empty>
          ) : (
            <>
              <p className="muted">{data.total} result{data.total !== 1 && 's'}</p>
              <div className="grid2">{data.items.map((j) => <JobCard key={j._id} job={j} />)}</div>
              {data.pages > 1 && (
                <div className="pager row gap center-x">
                  <button className="btn ghost sm" disabled={page <= 1} onClick={() => set('page', page - 1)}>Previous</button>
                  <span className="muted">Page {data.page} of {data.pages}</span>
                  <button className="btn ghost sm" disabled={page >= data.pages} onClick={() => set('page', page + 1)}>Next</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
