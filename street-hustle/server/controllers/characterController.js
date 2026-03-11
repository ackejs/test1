const { validationResult } = require('express-validator');
const Character = require('../models/Character');
const Player = require('../models/Player');

const CASE_COSTS = { common: 1000, rare: 10000, epic: 100000 };

function pickRarity(caseType) {
  const roll = Math.random();
  if (caseType === 'common') {
    if (roll < 0.70) return 'common';
    if (roll < 0.95) return 'rare';
    return 'epic';
  }
  if (caseType === 'rare') {
    if (roll < 0.30) return 'common';
    if (roll < 0.80) return 'rare';
    if (roll < 0.98) return 'epic';
    return 'legendary';
  }
  if (roll < 0.20) return 'rare';
  if (roll < 0.80) return 'epic';
  return 'legendary';
}

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

async function getDefinitions(req, res) {
  return res.json(Character.getDefinitions());
}

async function openCase(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Invalid input', details: errors.array() });

  const telegramId = req.telegramId;
  const caseType = req.body.case_type;
  const cost = CASE_COSTS[caseType];
  if (!cost) return res.status(400).json({ error: 'Invalid case type' });

  const player = Player.getByTelegramId(telegramId);
  if (player.money < cost) return res.status(400).json({ error: 'Not enough money' });

  const rarity = pickRarity(caseType);
  const defs = Character.getDefinitions().filter((c) => c.rarity === rarity);
  const character = randomFrom(defs);

  const isDup = !!Character.hasCharacter(telegramId, character.id);
  Character.addCharacter(telegramId, character.id);

  const newMoney = player.money - cost;
  Player.setMoneyAndPassive(telegramId, newMoney, player.passive_income);

  return res.json({ character_obtained: character, is_duplicate: isDup, money_spent: cost });
}

module.exports = { getDefinitions, openCase };
