const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const redis = require('../db/redis');

const JWT_SECRET  = process.env.JWT_SECRET  || 'dev_secret_change_in_prod';
const JWT_EXPIRES = process.env.JWT_EXPIRES_IN || '7d';
const CACHE_TTL   = 60 * 60; // 1 hour in seconds

const signToken = (id) => jwt.sign({ id }, JWT_SECRET, { expiresIn: JWT_EXPIRES });

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    const { firstName, lastName, email, password } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ message: 'Email already in use' });

    const user = await User.create({ firstName, lastName, email, password });
    const safeUser = user.toSafeJSON();

    // Cache the new user profile
    await redis.setex(`user:${user.id}`, CACHE_TTL, JSON.stringify(safeUser));

    const token = signToken(user.id);
    res.status(201).json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.isActive) return res.status(403).json({ message: 'Account disabled' });

    const safeUser = user.toSafeJSON();
    await redis.setex(`user:${user.id}`, CACHE_TTL, JSON.stringify(safeUser));

    const token = signToken(user.id);
    res.json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  res.json({ user: req.user });
};
