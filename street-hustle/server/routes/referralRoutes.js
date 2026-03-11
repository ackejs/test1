const express = require('express');
const { body, param } = require('express-validator');
const { validateTelegramUser } = require('../middleware/validateTelegramUser');
const referralController = require('../controllers/referralController');

const router = express.Router();

router.get(
  '/:telegram_id',
  param('telegram_id').isString(),
  validateTelegramUser,
  referralController.getReferral
);

router.post(
  '/claim',
  body('telegram_id').isString(),
  validateTelegramUser,
  referralController.claimReferral
);

module.exports = router;
