const r = require('express').Router();
const { User, Company, Job, Application } = require('../models');
const { protect, wrap, notify } = require('../auth');
r.use(protect('admin'));

r.get('/stats', wrap(async (req, res) => {
  const [candidates, employers, companies, pending, jobs, applications, reported] = await Promise.all([
    User.countDocuments({ role: 'candidate' }), User.countDocuments({ role: 'employer' }), Company.countDocuments(),
    Company.countDocuments({ verificationStatus: 'pending' }), Job.countDocuments({ status: 'published' }), Application.countDocuments(),
    Job.countDocuments({ 'reports.0': { $exists: true }, status: { $ne: 'removed' } }),
  ]);
  res.json({ candidates, employers, companies, pending, jobs, applications, reported });
}));

r.get('/users', wrap(async (req, res) => res.json(await User.find({ role: { $ne: 'admin' } }).sort('-createdAt').limit(200))));
r.patch('/users/:id/toggle', wrap(async (req, res) => {
  const u = await User.findOne({ _id: req.params.id, role: { $ne: 'admin' } });
  if (!u) return res.status(404).json({ message: 'User not found' });
  u.active = !u.active; await u.save(); res.json(u);
}));

r.get('/companies', wrap(async (req, res) => res.json(await Company.find().sort('-createdAt').populate('owner', 'name email'))));
r.patch('/companies/:id/verify', wrap(async (req, res) => {
  const { status } = req.body;
  if (!['verified', 'rejected', 'pending'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const c = await Company.findByIdAndUpdate(req.params.id, { verificationStatus: status }, { new: true });
  if (!c) return res.status(404).json({ message: 'Company not found' });
  await notify(c.owner, `Your company "${c.name}" was ${status}`, '/employer/company');
  res.json(c);
}));

r.get('/reports', wrap(async (req, res) => res.json(await Job.find({ 'reports.0': { $exists: true }, status: { $ne: 'removed' } })
  .populate('company', 'name').populate('reports.user', 'name'))));
r.patch('/jobs/:id/remove', wrap(async (req, res) => {
  const j = await Job.findByIdAndUpdate(req.params.id, { status: 'removed' }, { new: true }).populate('company');
  if (!j) return res.status(404).json({ message: 'Job not found' });
  await notify(j.company.owner, `Your listing "${j.title}" was removed after review`, '/employer');
  res.json(j);
}));
r.patch('/jobs/:id/dismiss', wrap(async (req, res) => res.json(await Job.findByIdAndUpdate(req.params.id, { reports: [] }, { new: true }))));

module.exports = r;
