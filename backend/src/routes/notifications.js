const r = require('express').Router();
const { Notification } = require('../models');
const { protect, wrap } = require('../auth');
r.use(protect());
r.get('/', wrap(async (req, res) => {
  const items = await Notification.find({ user: req.user._id }).sort('-createdAt').limit(50);
  res.json({ items, unread: items.filter((n) => !n.readAt).length });
}));
r.patch('/read-all', wrap(async (req, res) => { await Notification.updateMany({ user: req.user._id, readAt: null }, { readAt: new Date() }); res.json({ ok: true }); }));
r.patch('/:id/read', wrap(async (req, res) => { await Notification.updateOne({ _id: req.params.id, user: req.user._id }, { readAt: new Date() }); res.json({ ok: true }); }));
r.delete('/:id', wrap(async (req, res) => { await Notification.deleteOne({ _id: req.params.id, user: req.user._id }); res.json({ ok: true }); }));
module.exports = r;
