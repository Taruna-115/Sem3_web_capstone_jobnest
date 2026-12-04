const r = require('express').Router();
const { Application, Job, Company, CandidateProfile } = require('../models');
const { protect, wrap, notify } = require('../auth');

const STATUSES = ['applied', 'shortlisted', 'interview', 'rejected'];

// Candidate applies (one application per job, enforced in code and by a unique index)
r.post('/', protect('candidate'), wrap(async (req, res) => {
  const job = await Job.findById(req.body.jobId).populate('company');
  if (!job || job.status !== 'published') return res.status(404).json({ message: 'This job is not open for applications' });
  if (job.deadline && job.deadline < new Date()) return res.status(400).json({ message: 'The deadline for this job has passed' });
  const profile = await CandidateProfile.findOne({ user: req.user._id }).select('+resume.data');
  if (!profile?.resume?.data) return res.status(400).json({ message: 'Upload your resume in your profile before applying' });
  if (await Application.findOne({ job: job._id, candidate: req.user._id })) return res.status(409).json({ message: 'You have already applied to this job' });
  const app = await Application.create({
    job: job._id, candidate: req.user._id, coverLetter: req.body.coverLetter,
    resumeSnapshot: { name: profile.resume.name, data: profile.resume.data },
  });
  await notify(job.company.owner, `${req.user.name} applied for "${job.title}"`, `/employer/jobs/${job._id}/applicants`);
  res.status(201).json({ id: app._id, status: app.status });
}));

r.get('/mine', protect('candidate'), wrap(async (req, res) => {
  res.json(await Application.find({ candidate: req.user._id }).sort('-appliedAt')
    .populate({ path: 'job', select: 'title type location workMode company', populate: { path: 'company', select: 'name logo' } }));
}));

r.delete('/:id', protect('candidate'), wrap(async (req, res) => {
  const a = await Application.findOneAndDelete({ _id: req.params.id, candidate: req.user._id });
  if (!a) return res.status(404).json({ message: 'Application not found' });
  res.json({ message: 'Application withdrawn' });
}));

r.get('/job/:jobId', protect('employer'), wrap(async (req, res) => {
  const c = await Company.findOne({ owner: req.user._id });
  const job = c && await Job.findOne({ _id: req.params.jobId, company: c._id });
  if (!job) return res.status(404).json({ message: 'Job not found' });
  const { status } = req.query;
  const apps = await Application.find({ job: job._id, ...(STATUSES.includes(status) ? { status } : {}) })
    .sort('-appliedAt').populate('candidate', 'name email').lean();
  const profiles = await CandidateProfile.find({ user: { $in: apps.map((a) => a.candidate._id) } }).select('user headline skills location').lean();
  apps.forEach((a) => { a.profile = profiles.find((p) => String(p.user) === String(a.candidate._id)) || {}; });
  res.json({ job, applications: apps });
}));

// Ownership check: the candidate who applied, or the recruiter who owns the job
const load = async (req) => {
  const a = await Application.findById(req.params.id).populate('job').populate('candidate', 'name email');
  if (!a) return null;
  if (req.user.role === 'candidate') return String(a.candidate._id) === String(req.user._id) ? a : null;
  const c = await Company.findOne({ owner: req.user._id });
  return c && String(a.job.company) === String(c._id) ? a : null;
};

r.get('/:id', protect('employer'), wrap(async (req, res) => {
  const a = await load(req);
  if (!a) return res.status(404).json({ message: 'Application not found' });
  res.json({ application: a, profile: await CandidateProfile.findOne({ user: a.candidate._id }).lean() });
}));

r.patch('/:id/status', protect('employer'), wrap(async (req, res) => {
  const { status, note } = req.body;
  if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const a = await load(req);
  if (!a) return res.status(404).json({ message: 'Application not found' });
  const changed = a.status !== status;
  a.status = status;
  if (note) a.notes.push({ text: note });
  await a.save();
  if (changed) await notify(a.candidate._id, `Your application for "${a.job.title}" is now ${status}`, '/candidate/applications');
  res.json(a);
}));

r.post('/:id/notes', protect('employer'), wrap(async (req, res) => {
  if (!req.body.text) return res.status(400).json({ message: 'Write a note first' });
  const a = await load(req);
  if (!a) return res.status(404).json({ message: 'Application not found' });
  a.notes.push({ text: req.body.text }); await a.save();
  res.json(a);
}));

r.get('/:id/resume', protect('employer', 'candidate'), wrap(async (req, res) => {
  if (!(await load(req))) return res.status(404).json({ message: 'Not found' });
  const a = await Application.findById(req.params.id).select('+resumeSnapshot.data');
  res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': 'inline' });
  res.send(a.resumeSnapshot.data);
}));

module.exports = r;
