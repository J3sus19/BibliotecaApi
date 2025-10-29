const express = require('express');
const router = express.Router();
const {
  createLoan, returnBook, activeLoans, overdueLoans, historyByUser
} = require('../controllers/loansController');

router.post('/', createLoan);
router.post('/:loan_id/return', returnBook);
router.get('/active', activeLoans);
router.get('/overdue', overdueLoans);
router.get('/history/:user_id', historyByUser);

module.exports = router;
