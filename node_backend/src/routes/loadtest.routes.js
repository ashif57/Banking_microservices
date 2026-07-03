const express = require('express');
const { pushJobs, clearJobs, getStatus } = require('../controllers/loadtest.controller');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Require auth so random visitors can't spam the queues
router.use(protect);

router.get('/',    getStatus);
router.post('/',   pushJobs);
router.delete('/', clearJobs);

module.exports = router;
