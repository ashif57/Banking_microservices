const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');
require('dotenv').config();

const sequelize   = require('./db/sequelize');
const redis       = require('./db/redis');
const authRoutes  = require('./routes/auth.routes');
const accountRoutes = require('./routes/account.routes');
const loadtestRoutes = require('./routes/loadtest.routes');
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
  try { await redis.ping(); }             catch { cacheStatus = 'unavailable'; }

  // Only DB is required for the service to be healthy
  // Redis is optional — degraded but still serving traffic
  const ok = dbStatus === 'ok';
  res.status(ok ? 200 : 503).json({
    status:    ok ? (cacheStatus === 'ok' ? 'ok' : 'degraded') : 'error',
    service:   'account-service',
    db:        dbStatus,
    cache:     cacheStatus,
    timestamp: new Date().toISOString(),
  });
});

// ── Routes ────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/admin/load-test', loadtestRoutes);

app.use(errorHandler);

// ── Bootstrap ─────────────────────────────────────────────
const start = async () => {
  try {
    await sequelize.authenticate();
    console.log('PostgreSQL connected');

    // sync({ alter: true }) in dev, sync() (create-only) in production
    // Tables are also created by the init container / migrate.js in production
    await sequelize.sync({ alter: process.env.NODE_ENV !== 'production' });
    console.log('Database synced');

    app.listen(PORT, () => console.log(`Account Service running on port ${PORT}`));
  } catch (err) {
    console.error('Startup error:', err.message);
    process.exit(1);
  }
};

start();
module.exports = app;
