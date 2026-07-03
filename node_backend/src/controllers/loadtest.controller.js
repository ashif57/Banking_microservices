const redis = require('../db/redis');

const QUEUES = {
  account:     'account-service:queue',
  transaction: 'transaction-service:queue',
  pending:     'transaction-service:pending',
};

// POST /api/admin/load-test
exports.pushJobs = async (req, res, next) => {
  try {
    const { count = 20 } = req.body;
    const n = Math.min(Math.max(parseInt(count, 10) || 20, 1), 200);

    const jobs = Array.from({ length: n }, (_, i) =>
      JSON.stringify({ jobId: `job-${Date.now()}-${i}`, ts: Date.now() })
    );

    // Push to all KEDA-watched queues in parallel
    await Promise.all([
      redis.lpush(QUEUES.account,     ...jobs),
      redis.lpush(QUEUES.transaction, ...jobs),
      redis.lpush(QUEUES.pending,     ...jobs),
    ]);

    // Read back current lengths
    const [accountLen, txLen, pendingLen] = await Promise.all([
      redis.llen(QUEUES.account),
      redis.llen(QUEUES.transaction),
      redis.llen(QUEUES.pending),
    ]);

    res.json({
      pushed: n,
      queues: {
        [QUEUES.account]:     accountLen,
        [QUEUES.transaction]: txLen,
        [QUEUES.pending]:     pendingLen,
      },
      message: `Pushed ${n} jobs. KEDA will scale within ~15s.`,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/load-test  — drain all queues (scale back down)
exports.clearJobs = async (req, res, next) => {
  try {
    await Promise.all(Object.values(QUEUES).map((q) => redis.del(q)));
    res.json({ message: 'All queues cleared. KEDA will scale down after cooldown (~2 min).' });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/load-test  — current queue depths
exports.getStatus = async (req, res, next) => {
  try {
    const [accountLen, txLen, pendingLen] = await Promise.all([
      redis.llen(QUEUES.account),
      redis.llen(QUEUES.transaction),
      redis.llen(QUEUES.pending),
    ]);

    res.json({
      queues: {
        [QUEUES.account]:     accountLen,
        [QUEUES.transaction]: txLen,
        [QUEUES.pending]:     pendingLen,
      },
    });
  } catch (err) {
    next(err);
  }
};
