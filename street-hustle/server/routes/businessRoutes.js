const express = require('express');
const { body } = require('express-validator');
const { validateTelegramUser } = require('../middleware/validateTelegramUser');
const businessController = require('../controllers/businessController');

const router = express.Router();

router.get('/types', businessController.getTypes);

router.post(
  '/buy',
  body('telegram_id').isString(),
  body('business_type_id').isInt({ min: 1 }),
  validateTelegramUser,
  businessController.buyBusiness
);

router.post(
  '/upgrade',
  body('telegram_id').isString(),
  body('business_type_id').isInt({ min: 1 }),
  validateTelegramUser,
  businessController.upgradeBusiness
);

module.exports = router;
