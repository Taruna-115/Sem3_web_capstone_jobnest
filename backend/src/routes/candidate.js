const r = require('express').Router();
const multer = require('multer');
const { CandidateProfile } = require('../models');
const { protect, wrap } = require('../auth');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } });
const arr = (v) => (Array.isArray(v) ? v : String(v || '').split(',')).map((s) => String(s).trim()).filter(Boolean);

r.use(protect('candidate'));

r.get('/profile', wrap(async (req, res) => {
  const p = await CandidateProfile.findOneAndUpdate({ user: req.user._id }, { $setOnInsert: { user: req.user._id } }, { upsert: true, new: true });
  res.json(p);
}));

r.put('/profile', wrap(async (req, res) => {
  const b = req.body;
  const upd = {
    headline: b.headline, phone: b.phone, location: b.location, about: b.about,
    education: (b.education || []).filter((e) => e.school || e.degree),
    experience: (b.experience || []).filter((e) => e.company || e.role),
    skills: arr(b.skills), links: { github: b.links?.github, linkedin: b.links?.linkedin, portfolio: b.links?.portfolio },
  };
  res.json(await CandidateProfile.findOneAndUpdate({ user: req.user._id }, upd, { upsert: true, new: true }));
}));

r.post('/resume', upload.single('resume'), wrap(async (req, res) => {
  const f = req.file;
  if (!f) return res.status(400).json({ message: 'Choose a PDF file' });
  if (f.mimetype !== 'application/pdf' || f.buffer.slice(0, 4).toString() !== '%PDF') return res.status(400).json({ message: 'Only PDF files are allowed' });
  res.json(await CandidateProfile.findOneAndUpdate({ user: req.user._id },
    { resume: { name: f.originalname, size: f.size, data: f.buffer, uploadedAt: new Date() } }, { upsert: true, new: true }));
}));

r.get('/resume', wrap(async (req, res) => {
  const p = await CandidateProfile.findOne({ user: req.user._id }).select('+resume.data');
  if (!p?.resume?.data) return res.status(404).json({ message: 'No resume uploaded' });
  res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': 'inline' });
  res.send(p.resume.data);
}));

r.delete('/resume', wrap(async (req, res) => {
  res.json(await CandidateProfile.findOneAndUpdate({ user: req.user._id }, { $unset: { resume: 1 } }, { new: true }));
}));

module.exports = r;
