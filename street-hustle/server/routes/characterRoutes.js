const express = require('express');
const { body } = require('express-validator');
const { validateTelegramUser } = require('../middleware/validateTelegramUser');
const characterController = require('../controllers/characterController');

const router = express.Router();

router.get('/definitions', characterController.getDefinitions);

router.post(
  '/open-case',
  body('telegram_id').isString(),
  body('case_type').isIn(['common', 'rare', 'epic']),
  validateTelegramUser,
  characterController.openCase
);

module.exports = router;
