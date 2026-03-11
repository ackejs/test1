const { validationResult } = require('express-validator');
const Player = require('../models/Player');
const Character = require('../models/Character');
const Business = require('../models/Business');
const Referral = require('../models/Referral');

const DEFAULT_TAP_POWER = 5;
const XP_PER_MONEY = 0.001;
const XP_PER_LEVEL = 1000;
const LEVEL_TAP_BONUS = 1;
const MAX_OFFLINE_HOURS = 8;

const tapRate = new Map();

function nowSec() {
  return Math.floor(Date.now() / 1000);
}

function calcBonuses(characters) {
  const bonuses = { tap_power: 0, passive_income: 0, business_income: 0, all_income: 0 };
  characters.forEach((c) => {
    if (bonuses[c.bonus_type] !== undefined) bonuses[c.bonus_type] += c.bonus_value;
  });
  return bonuses;
}

function calcPassiveIncome(businesses, businessTypes, bonuses) {
  let base = 0;
  const typeMap = new Map(businessTypes.map((b) => [b.id, b]));
  businesses.forEach((pb) => {
    const bt = typeMap.get(pb.business_type_id);
    if (!bt) return;
    const income = bt.base_income * pb.quantity * Math.pow(1.20, Math.max(0, pb.level - 1));
    base += income;
  });
  const multiplier = 1 + bonuses.passive_income + bonuses.business_income + bonuses.all_income;
  return base * multiplier;
}

function applyXpAndLevel(player, moneyGained) {
  const xpGained = moneyGained * XP_PER_MONEY;
  const newExp = player.experience + xpGained;
  const newLevel = Math.floor(newExp / XP_PER_LEVEL) + 1;
  const newTapPower = DEFAULT_TAP_POWER + (newLevel - 1) * LEVEL_TAP_BONUS;
  return { newExp, newLevel, newTapPower };
}

function rateLimitTap(telegramId, taps) {
  const windowMs = 10000;
  const limit = 200;
  const now = Date.now();
  const entry = tapRate.get(telegramId) || [];
  const filtered = entry.filter((t) => now - t < windowMs);
  for (let i = 0; i < taps; i += 1) filtered.push(now);
  tapRate.set(telegramId, filtered);
  return filtered.length <= limit;
}

async function initPlayer(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Invalid input', details: errors.array() });

  const telegramId = req.telegramId;
  const { username, referral_code } = req.body;

  let player = Player.getByTelegramId(telegramId);
  if (!player) {
    const generatedCode = `R${telegramId.slice(-6)}${Math.floor(Math.random() * 900 + 100)}`;
    let referredBy = null;
    if (referral_code) {
      const referrer = Referral.getReferralByCode(referral_code);
      if (referrer) {
        referredBy = referrer.telegram_id;
        Referral.createReferral(referrer.telegram_id, telegramId);
      }
    }
    player = Player.createPlayer({ telegram_id: telegramId, username, referral_code: generatedCode, referred_by: referredBy });
  } else if (!player.referral_code) {
    const generatedCode = `R${telegramId.slice(-6)}${Math.floor(Math.random() * 900 + 100)}`;
    Player.setReferralCode(telegramId, generatedCode);
  }

  const state = Player.getFullState(telegramId);
  const characters = state.characters || [];
  const bonuses = calcBonuses(characters);
  const businessTypes = Business.getBusinessTypes();
  const passiveIncome = calcPassiveIncome(state.businesses || [], businessTypes, bonuses);

  let offline = 0;
  const lastLogin = player.last_login_time || 0;
  if (lastLogin > 0) {
    const elapsed = Math.min(nowSec() - lastLogin, MAX_OFFLINE_HOURS * 3600);
    offline = Math.max(0, elapsed) * passiveIncome;
  }

  let money = player.money + offline;
  let totalEarned = player.total_money_earned + offline;
  const { newExp, newLevel, newTapPower } = applyXpAndLevel(player, offline);

  Player.updateMoneyAndStats(telegramId, money, totalEarned, newLevel, newExp, newTapPower, passiveIncome);
  Player.updateLoginTime(telegramId, nowSec());

  const updated = Player.getFullState(telegramId);
  return res.json({
    player: updated.player,
    businesses: updated.businesses,
    characters: updated.characters,
    offline_earnings_gained: offline
  });
}

async function getPlayer(req, res) {
  const telegramId = req.telegramId;
  const state = Player.getFullState(telegramId);
  if (!state) return res.status(404).json({ error: 'Player not found' });
  return res.json(state);
}

async function tap(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Invalid input', details: errors.array() });

  const telegramId = req.telegramId;
  const taps = Math.min(100, Math.max(1, Number(req.body.taps || 1)));
  if (!rateLimitTap(telegramId, taps)) return res.status(429).json({ error: 'Tap rate limit exceeded' });

  const state = Player.getFullState(telegramId);
  if (!state) return res.status(404).json({ error: 'Player not found' });

  const bonuses = calcBonuses(state.characters || []);
  const tapMultiplier = 1 + bonuses.tap_power + bonuses.all_income;
  const moneyGained = taps * state.player.tap_power * tapMultiplier;

  const money = state.player.money + moneyGained;
  const totalEarned = state.player.total_money_earned + moneyGained;
  const { newExp, newLevel, newTapPower } = applyXpAndLevel(state.player, moneyGained);

  Player.updateMoney(telegramId, money, totalEarned, newExp, newLevel, newTapPower);

  return res.json({
    money_gained: moneyGained,
    new_money: money,
    new_level: newLevel,
    leveled_up: newLevel > state.player.level
  });
}

async function sync(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Invalid input', details: errors.array() });

  const telegramId = req.telegramId;
  const clientMoney = Number(req.body.money || 0);

  const state = Player.getByTelegramId(telegramId);
  if (!state) return res.status(404).json({ error: 'Player not found' });

  const serverMoney = state.money;
  const delta = clientMoney - serverMoney;
  const maxGain = state.passive_income * 3600;
  const accepted = Math.max(0, Math.min(delta, maxGain));

  const newMoney = serverMoney + accepted;
  const totalEarned = state.total_money_earned + accepted;
  const { newExp, newLevel, newTapPower } = applyXpAndLevel(state, accepted);
  Player.updateMoney(telegramId, newMoney, totalEarned, newExp, newLevel, newTapPower);

  return res.json({ accepted_money: accepted, server_money: newMoney });
}

module.exports = { initPlayer, getPlayer, tap, sync };
