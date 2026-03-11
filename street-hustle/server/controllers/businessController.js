const { validationResult } = require('express-validator');
const Business = require('../models/Business');
const Player = require('../models/Player');
const Character = require('../models/Character');

const UPGRADE_COST_MULTIPLIER = 1.5;
const UPGRADE_INCOME_MULTIPLIER = 1.20;
const MAX_BUSINESS_LEVEL = 100;

function calcBonuses(characters) {
  const bonuses = { passive_income: 0, business_income: 0, all_income: 0 };
  characters.forEach((c) => {
    if (bonuses[c.bonus_type] !== undefined) bonuses[c.bonus_type] += c.bonus_value;
  });
  return bonuses;
}

function calcPassiveIncome(telegramId) {
  const businessTypes = Business.getBusinessTypes();
  const typeMap = new Map(businessTypes.map((b) => [b.id, b]));
  const businesses = Business.getPlayerBusinesses(telegramId);
  const characters = Character.getPlayerCharacters(telegramId);
  const bonuses = calcBonuses(characters);

  let base = 0;
  businesses.forEach((pb) => {
    const bt = typeMap.get(pb.business_type_id);
    if (!bt) return;
    const income = bt.base_income * pb.quantity * Math.pow(UPGRADE_INCOME_MULTIPLIER, Math.max(0, pb.level - 1));
    base += income;
  });
  const multiplier = 1 + bonuses.passive_income + bonuses.business_income + bonuses.all_income;
  return base * multiplier;
}

async function getTypes(req, res) {
  return res.json(Business.getBusinessTypes());
}

async function buyBusiness(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Invalid input', details: errors.array() });

  const telegramId = req.telegramId;
  const businessTypeId = Number(req.body.business_type_id);
  const player = Player.getByTelegramId(telegramId);
  const businessType = Business.getBusinessTypes().find((b) => b.id === businessTypeId);
  if (!businessType) return res.status(404).json({ error: 'Business type not found' });

  const current = Business.getPlayerBusiness(telegramId, businessTypeId);
  const currentLevel = current ? current.level : 0;
  const cost = businessType.base_cost * Math.pow(1.15, currentLevel);

  if (player.money < cost) return res.status(400).json({ error: 'Not enough money' });

  const newMoney = player.money - cost;
  Business.upsertPlayerBusiness(telegramId, businessTypeId);
  const newPassive = calcPassiveIncome(telegramId);
  Player.setMoneyAndPassive(telegramId, newMoney, newPassive);

  const businessState = Business.getPlayerBusiness(telegramId, businessTypeId);
  return res.json({ success: true, new_money: newMoney, business_state: businessState, new_passive_income: newPassive });
}

async function upgradeBusiness(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Invalid input', details: errors.array() });

  const telegramId = req.telegramId;
  const businessTypeId = Number(req.body.business_type_id);
  const player = Player.getByTelegramId(telegramId);
  const businessType = Business.getBusinessTypes().find((b) => b.id === businessTypeId);
  if (!businessType) return res.status(404).json({ error: 'Business type not found' });

  const current = Business.getPlayerBusiness(telegramId, businessTypeId);
  if (!current) return res.status(400).json({ error: 'Business not owned' });
  if (current.level >= MAX_BUSINESS_LEVEL) return res.status(400).json({ error: 'Max level reached' });

  const cost = businessType.base_cost * UPGRADE_COST_MULTIPLIER * current.level;
  if (player.money < cost) return res.status(400).json({ error: 'Not enough money' });

  const newMoney = player.money - cost;
  const upgraded = Business.upgradePlayerBusiness(telegramId, businessTypeId);
  const newIncome = businessType.base_income * upgraded.quantity * Math.pow(UPGRADE_INCOME_MULTIPLIER, upgraded.level - 1);

  const newPassive = calcPassiveIncome(telegramId);
  Player.setMoneyAndPassive(telegramId, newMoney, newPassive);

  return res.json({ success: true, new_money: newMoney, new_income: newIncome, new_level: upgraded.level });
}

module.exports = { getTypes, buyBusiness, upgradeBusiness };
