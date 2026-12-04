const r = require('express').Router();
const { Company, Job, User } = require('../models');
const { protect, wrap, notify } = require('../auth');

r.get('/mine', protect('employer'), wrap(async (req, res) => res.json(await Company.findOne({ owner: req.user._id }))));

r.put('/mine', protect('employer'), wrap(async (req, res) => {
  const b = req.body;
  if (!b.name) return res.status(400).json({ message: 'Company name is required' });
  const data = ['name', 'description', 'website', 'logo', 'location', 'industry', 'size', 'recruiterName', 'recruiterPhone']
    .reduce((o, k) => ({ ...o, [k]: b[k] }), {});
  let c = await Company.findOne({ owner: req.user._id });
  if (!c) {
    c = await Company.create({ ...data, owner: req.user._id });
    const admins = await User.find({ role: 'admin' });
    await Promise.all(admins.map((a) => notify(a._id, `New company "${c.name}" is waiting for verification`, '/admin')));
  } else { Object.assign(c, data); await c.save(); }
  res.json(c);
}));

r.get('/:id', wrap(async (req, res) => {
  const c = await Company.findById(req.params.id).select('-owner');
  if (!c) return res.status(404).json({ message: 'Company not found' });
  res.json({ company: c, jobs: await Job.find({ company: c._id, status: 'published' }).sort('-createdAt') });
}));

module.exports = r;
