const r = require('express').Router();
const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { sign, protect, wrap } = require('../auth');

const pub = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });
const emailOk = (e) => /^\S+@\S+\.\S+$/.test(e || '');

r.post('/register', wrap(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !emailOk(email)) return res.status(400).json({ message: 'Enter a valid name and email' });
  if (!password || password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
  if (!['candidate', 'employer'].includes(role)) return res.status(400).json({ message: 'Choose candidate or employer' });
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'This email is already registered' });
  const user = await User.create({ name, email, role, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: sign(user), user: pub(user) });
}));

r.post('/login', wrap(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || '').toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password || '', user.password))) return res.status(401).json({ message: 'Incorrect email or password' });
  if (!user.active) return res.status(403).json({ message: 'This account has been suspended' });
  res.json({ token: sign(user), user: pub(user) });
}));

r.get('/me', protect(), (req, res) => res.json({ user: pub(req.user) }));

r.put('/password', protect(), wrap(async (req, res) => {
  const { current, next } = req.body;
  const u = await User.findById(req.user._id).select('+password');
  if (!(await bcrypt.compare(current || '', u.password))) return res.status(400).json({ message: 'Current password is incorrect' });
  if (!next || next.length < 8) return res.status(400).json({ message: 'New password must be at least 8 characters' });
  u.password = await bcrypt.hash(next, 10); await u.save();
  res.json({ message: 'Password updated' });
}));

r.put('/name', protect(), wrap(async (req, res) => {
  if (!req.body.name) return res.status(400).json({ message: 'Name is required' });
  req.user.name = req.body.name; await req.user.save();
  res.json({ user: pub(req.user) });
}));

module.exports = r;
