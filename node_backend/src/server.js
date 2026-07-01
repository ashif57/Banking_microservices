const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');
require('dotenv').config();

const sequelize   = require('./db/sequelize');
const redis       = require('./db/redis');
const authRoutes  = require('./routes/auth.routes');
const accountRoutes = require('./routes/account.routes');
const { errorHandler } = require('./middleware/errorHandler');

// Register models (associations must be loaded before sync)
require('./models/User');
require('./models/Account');

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(morgan('combined'));
app.use(express.json());

// ── Health ────────────────────────────────────────────────
app.get('/health', async (req, res) => {
  let dbStatus  = 'ok';
  let cacheStatus = 'ok';

  try { await sequelize.authenticate(); } catch { dbStatus = 'error'; }
  try { await redis.ping(); }             catch { cacheStatus = 'error'; }

  const ok = dbStatus === 'ok' && cacheStatus === 'ok';
  res.status(ok ? 200 : 503).json({
    status:    ok ? 'ok' : 'degraded',
    service:   'account-service',
    db:        dbStatus,
    cache:     cacheStatus,
    timestamp: new Date().toISOString(),
  });
});

// ── Routes ────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/accounts', accountRoutes);

app.use(errorHandler);

// ── Bootstrap ─────────────────────────────────────────────
const start = async () => {
  try {
    await sequelize.authenticate();
    console.log('PostgreSQL connected');

    // Auto-sync tables in development; in production run migrations explicitly
    if (process.env.NODE_ENV !== 'production') {
      await sequelize.sync({ alter: true });
      console.log('Database synced');
    }

    app.listen(PORT, () => console.log(`Account Service running on port ${PORT}`));
  } catch (err) {
    console.error('Startup error:', err.message);
    process.exit(1);
  }
};

start();
module.exports = app;
