const { Op } = require('sequelize');
const sequelize = require('../db/sequelize');
const Account = require('../models/Account');
const redis = require('../db/redis');

const CACHE_TTL = 30; // seconds — short TTL since balances change often

const cacheKey = (userId) => `accounts:${userId}`;

// GET /api/accounts
exports.getAccounts = async (req, res, next) => {
  try {
    const key = cacheKey(req.user.id);
    const cached = await redis.get(key);
    if (cached) {
      return res.json({ accounts: JSON.parse(cached), source: 'cache' });
    }

    const accounts = await Account.findAll({
      where: { userId: req.user.id, isActive: true },
      order: [['createdAt', 'DESC']],
    });

    await redis.setex(key, CACHE_TTL, JSON.stringify(accounts));
    res.json({ accounts });
  } catch (err) {
    next(err);
  }
};

// POST /api/accounts
exports.createAccount = async (req, res, next) => {
  try {
    const { accountType, initialDeposit = 0 } = req.body;
    const account = await Account.create({
      userId: req.user.id,
      accountType,
      balance: initialDeposit,
    });

    // Invalidate account list cache for this user
    await redis.del(cacheKey(req.user.id));

    res.status(201).json({ account });
  } catch (err) {
    next(err);
  }
};

// GET /api/accounts/:id
exports.getAccount = async (req, res, next) => {
  try {
    const account = await Account.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!account) return res.status(404).json({ message: 'Account not found' });
    res.json({ account });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/accounts/:id/balance
// Called internally by the transaction-service — uses a DB transaction + row-level lock
exports.updateBalance = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { amount } = req.body;

    // LOCK FOR UPDATE prevents race conditions under concurrent requests
    const account = await Account.findOne({
      where: { id: req.params.id },
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    if (!account) {
      await t.rollback();
      return res.status(404).json({ message: 'Account not found' });
    }

    const current = parseFloat(account.balance);
    const newBalance = parseFloat((current + amount).toFixed(2));

    if (newBalance < 0) {
      await t.rollback();
      return res.status(400).json({ message: 'Insufficient funds' });
    }

    account.balance = newBalance;
    await account.save({ transaction: t });
    await t.commit();

    // Invalidate cache for the account owner
    await redis.del(cacheKey(account.userId));

    res.json({ account });
  } catch (err) {
    await t.rollback();
    next(err);
  }
};
