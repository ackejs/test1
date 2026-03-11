const express = require('express');
const { query } = require('express-validator');
const leaderboardController = require('../controllers/leaderboardController');

const router = express.Router();

router.get(
  '/',
  query('type').optional().isIn(['money', 'level', 'passive_income']),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('telegram_id').optional().isString(),
  leaderboardController.getLeaderboard
);

module.exports = router;
