const jwt = require('jsonwebtoken');
const { User, Notification } = require('./models');

const sign = (u) => jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

// protect() = any logged-in user; protect('admin') = role based authorization
const protect = (...roles) => async (req, res, next) => {
  try {
    const h = req.headers.authorization || '';
    if (!h.startsWith('Bearer ')) return res.status(401).json({ message: 'Please log in to continue' });
    const { id } = jwt.verify(h.slice(7), process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user || !user.active) return res.status(401).json({ message: 'Account unavailable' });
    if (roles.length && !roles.includes(user.role)) return res.status(403).json({ message: 'You do not have access to this' });
    req.user = user;
    next();
  } catch { res.status(401).json({ message: 'Session expired, please log in again' }); }
};

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const notify = (user, message, link) => Notification.create({ user, message, link });
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = { sign, protect, wrap, notify, esc };
