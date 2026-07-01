const express = require('express');
const {
  getAccounts,
  createAccount,
  getAccount,
  updateBalance,
} = require('../controllers/account.controller');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getAccounts);
router.post('/', createAccount);
router.get('/:id', getAccount);
router.patch('/:id/balance', updateBalance);

module.exports = router;
