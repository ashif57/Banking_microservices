const jwt = require('jsonwebtoken');
const User = require('../models/User');
const redis = require('../db/redis');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_in_prod';
const CACHE_TTL  = 60 * 60; // 1 hour

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    // Try Redis cache first to avoid a DB hit on every request
    const cached = await redis.get(`user:${decoded.id}`);
    if (cached) {
      req.user = JSON.parse(cached);
      return next();
    }

    const user = await User.findByPk(decoded.id);
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const safeUser = user.toSafeJSON();
    await redis.setex(`user:${decoded.id}`, CACHE_TTL, JSON.stringify(safeUser));
    req.user = safeUser;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

module.exports = { protect };
