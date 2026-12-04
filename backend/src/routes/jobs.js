const r = require('express').Router();
const { Job, Company, Application, User } = require('../models');
const { protect, wrap, notify, esc } = require('../auth');

const fields = (b) => ({
  title: b.title, description: b.description, type: b.type, workMode: b.workMode, location: b.location, salary: b.salary,
  skills: (Array.isArray(b.skills) ? b.skills : String(b.skills || '').split(',')).map((s) => s.trim()).filter(Boolean),
  minExperience: Number(b.minExperience) || 0, eligibility: b.eligibility, deadline: b.deadline || undefined,
  status: ['draft', 'published', 'closed'].includes(b.status) ? b.status : 'published',
});

// Public search + filters
r.get('/', wrap(async (req, res) => {
  const { q, type, location, skills, workMode, experience, page = 1, limit = 9 } = req.query;
  const blocked = await Company.find({ verificationStatus: 'rejected' }).distinct('_id');
  const f = { status: 'published', company: { $nin: blocked }, $and: [{ $or: [{ deadline: null }, { deadline: { $gte: new Date() } }] }] };
  if (q) { const re = new RegExp(esc(q), 'i'); f.$and.push({ $or: [{ title: re }, { description: re }, { skills: re }] }); }
  if (type) f.type = type;
  if (workMode) f.workMode = workMode;
  if (location) f.location = new RegExp(esc(location), 'i');
  if (skills) f.skills = { $in: String(skills).split(',').filter(Boolean).map((s) => new RegExp(`^${esc(s.trim())}$`, 'i')) };
  if (experience !== undefined && experience !== '') f.minExperience = { $lte: Number(experience) };
  const n = Math.min(Number(limit) || 9, 30), p = Math.max(Number(page) || 1, 1);
  const [items, total] = await Promise.all([
    Job.find(f).sort('-createdAt').skip((p - 1) * n).limit(n).populate('company', 'name logo verificationStatus location'),
    Job.countDocuments(f),
  ]);
  res.json({ items, total, pages: Math.ceil(total / n) || 1, page: p });
}));

r.get('/meta/skills', wrap(async (req, res) => res.json((await Job.distinct('skills', { status: 'published' })).sort())));

// Employer: own jobs with applicant counts + dashboard stats
r.get('/mine/list', protect('employer'), wrap(async (req, res) => {
  const c = await Company.findOne({ owner: req.user._id });
  if (!c) return res.json({ company: null, jobs: [], stats: {} });
  const jobs = await Job.find({ company: c._id, status: { $ne: 'removed' } }).sort('-createdAt').lean();
  const agg = await Application.aggregate([{ $match: { job: { $in: jobs.map((j) => j._id) } } }, { $group: { _id: { job: '$job', status: '$status' }, n: { $sum: 1 } } }]);
  const stats = { applicants: 0, applied: 0, shortlisted: 0, interview: 0, rejected: 0 };
  jobs.forEach((j) => { j.applicants = 0; });
  agg.forEach(({ _id, n }) => {
    const j = jobs.find((x) => String(x._id) === String(_id.job));
    if (j) j.applicants += n;
    stats.applicants += n; stats[_id.status] += n;
  });
  stats.jobs = jobs.length; stats.live = jobs.filter((j) => j.status === 'published').length;
  res.json({ company: c, jobs, stats });
}));

r.get('/:id', wrap(async (req, res) => {
  const j = await Job.findById(req.params.id).populate('company', 'name logo website description verificationStatus location industry');
  if (!j || j.status === 'removed') return res.status(404).json({ message: 'This listing is no longer available' });
  res.json(j);
}));

r.post('/', protect('employer'), wrap(async (req, res) => {
  const c = await Company.findOne({ owner: req.user._id });
  if (!c) return res.status(400).json({ message: 'Create your company profile first' });
  if (!req.body.title || !req.body.description) return res.status(400).json({ message: 'Title and description are required' });
  res.status(201).json(await Job.create({ ...fields(req.body), company: c._id }));
}));

const own = async (req) => {
  const c = await Company.findOne({ owner: req.user._id });
  return c && Job.findOne({ _id: req.params.id, company: c._id });
};

r.put('/:id', protect('employer'), wrap(async (req, res) => {
  const j = await own(req);
  if (!j) return res.status(404).json({ message: 'Job not found' });
  if (j.status === 'removed') return res.status(403).json({ message: 'This listing was removed by an admin' });
  Object.assign(j, fields(req.body)); await j.save();
  res.json(j);
}));

r.delete('/:id', protect('employer'), wrap(async (req, res) => {
  const j = await own(req);
  if (!j) return res.status(404).json({ message: 'Job not found' });
  await Application.deleteMany({ job: j._id }); await j.deleteOne();
  res.json({ message: 'Listing deleted' });
}));

r.post('/:id/report', protect('candidate'), wrap(async (req, res) => {
  const j = await Job.findById(req.params.id);
  if (!j) return res.status(404).json({ message: 'Job not found' });
  if (j.reports.some((x) => String(x.user) === String(req.user._id))) return res.status(409).json({ message: 'You already reported this listing' });
  j.reports.push({ user: req.user._id, reason: req.body.reason || 'No reason given' }); await j.save();
  const admins = await User.find({ role: 'admin' });
  await Promise.all(admins.map((a) => notify(a._id, `Listing "${j.title}" was reported`, '/admin')));
  res.json({ message: 'Thanks, our team will review this listing' });
}));

module.exports = r;
