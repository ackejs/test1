const { validationResult } = require('express-validator');
const Referral = require('../models/Referral');
const Player = require('../models/Player');

const REFERRAL_BONUS = 500;
const XP_PER_MONEY = 0.001;
const XP_PER_LEVEL = 1000;
const DEFAULT_TAP_POWER = 5;
const LEVEL_TAP_BONUS = 1;

function applyXpAndLevel(player, moneyGained) {
  const xpGained = moneyGained * XP_PER_MONEY;
  const newExp = player.experience + xpGained;
  const newLevel = Math.floor(newExp / XP_PER_LEVEL) + 1;
  const newTapPower = DEFAULT_TAP_POWER + (newLevel - 1) * LEVEL_TAP_BONUS;
  return { newExp, newLevel, newTapPower };
}

async function getReferral(req, res) {
  const telegramId = req.telegramId;
  const player = Player.getByTelegramId(telegramId);
  if (!player) return res.status(404).json({ error: 'Player not found' });

  const stats = Referral.getReferralStats(telegramId);
  const totalBonus = (stats.total - stats.unclaimed) * REFERRAL_BONUS;

  return res.json({ referral_code: player.referral_code, total_referrals: stats.total, total_bonus_earned: totalBonus });
}

async function claimReferral(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Invalid input', details: errors.array() });

  const telegramId = req.telegramId;
  const player = Player.getByTelegramId(telegramId);
  if (!player) return res.status(404).json({ error: 'Player not found' });

  const paidCount = Referral.markReferralsPaid(telegramId);
  const bonus = paidCount * REFERRAL_BONUS;

  const newMoney = player.money + bonus;
  const totalEarned = player.total_money_earned + bonus;
  const { newExp, newLevel, newTapPower } = applyXpAndLevel(player, bonus);
  Player.updateMoney(telegramId, newMoney, totalEarned, newExp, newLevel, newTapPower);

  const stats = Referral.getReferralStats(telegramId);
  return res.json({ bonus_paid: bonus, total_referrals: stats.total });
}

module.exports = { getReferral, claimReferral };
