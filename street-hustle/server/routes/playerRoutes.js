const express = require('express');
const { body, param } = require('express-validator');
const { validateTelegramUser } = require('../middleware/validateTelegramUser');
const playerController = require('../controllers/playerController');

const router = express.Router();

router.post(
  '/init',
  body('telegram_id').optional().isString(),
  body('username').optional().isString().isLength({ max: 64 }),
  body('referral_code').optional().isString().isLength({ max: 32 }),
  validateTelegramUser,
  playerController.initPlayer
);

router.get(
  '/:telegram_id',
  param('telegram_id').isString(),
  validateTelegramUser,
  playerController.getPlayer
);

router.post(
  '/:telegram_id/tap',
  param('telegram_id').isString(),
  body('taps').isInt({ min: 1, max: 100 }),
  validateTelegramUser,
  playerController.tap
);

router.post(
  '/:telegram_id/sync',
  param('telegram_id').isString(),
  body('money').isNumeric(),
  body('passive_income').optional().isNumeric(),
  body('last_active').optional().isNumeric(),
  validateTelegramUser,
  playerController.sync
);

module.exports = router;
