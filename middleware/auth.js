const jwt = require('jsonwebtoken');
require('dotenv').config();

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'] || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
  if (!token) return res.status(401).json({ message: 'Token missing' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

const isAdmin = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden: admin only' });
  next();
};

const isSelfOrAdmin = (req, res, next) => {
  const targetId = Number(req.params.id);
  const requesterId = Number(req.user?.id);
  if (req.user.role === 'admin' || requesterId === targetId) return next();
  return res.status(403).json({ message: 'Forbidden: not allowed' });
};

module.exports = { authenticateToken, isAdmin, isSelfOrAdmin };
