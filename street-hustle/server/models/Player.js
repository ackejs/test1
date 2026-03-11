const { db } = require('../database/database');

function getByTelegramId(telegramId) {
  return db.prepare('SELECT * FROM players WHERE telegram_id = ?').get(telegramId);
}

function createPlayer({ telegram_id, username, referral_code, referred_by }) {
  const stmt = db.prepare(
    'INSERT INTO players (telegram_id, username, referral_code, referred_by, last_login_time) VALUES (?, ?, ?, ?, ?)' 
  );
  stmt.run(telegram_id, username || 'Anonymous', referral_code, referred_by || null, Math.floor(Date.now() / 1000));
  return getByTelegramId(telegram_id);
}

function updateLoginTime(telegramId, ts) {
  db.prepare('UPDATE players SET last_login_time = ? WHERE telegram_id = ?').run(ts, telegramId);
}

function updateMoneyAndStats(telegramId, money, totalEarned, level, experience, tapPower, passiveIncome) {
  db.prepare(
    'UPDATE players SET money = ?, total_money_earned = ?, level = ?, experience = ?, tap_power = ?, passive_income = ? WHERE telegram_id = ?'
  ).run(money, totalEarned, level, experience, tapPower, passiveIncome, telegramId);
}

function updateMoney(telegramId, money, totalEarned, experience, level, tapPower) {
  db.prepare(
    'UPDATE players SET money = ?, total_money_earned = ?, experience = ?, level = ?, tap_power = ? WHERE telegram_id = ?'
  ).run(money, totalEarned, experience, level, tapPower, telegramId);
}

function setMoneyAndPassive(telegramId, money, passiveIncome) {
  db.prepare('UPDATE players SET money = ?, passive_income = ? WHERE telegram_id = ?').run(money, passiveIncome, telegramId);
}

function setReferralCode(telegramId, code) {
  db.prepare('UPDATE players SET referral_code = ? WHERE telegram_id = ?').run(code, telegramId);
}

function getFullState(telegramId) {
  const player = getByTelegramId(telegramId);
  if (!player) return null;
  const businesses = db.prepare('SELECT * FROM player_businesses WHERE telegram_id = ?').all(telegramId);
  const characters = db.prepare(
    'SELECT pc.*, cd.name, cd.rarity, cd.bonus_type, cd.bonus_value, cd.description, cd.icon FROM player_characters pc JOIN character_definitions cd ON pc.character_id = cd.id WHERE pc.telegram_id = ?'
  ).all(telegramId);
  return { player, businesses, characters };
}

module.exports = {
  getByTelegramId,
  createPlayer,
  updateLoginTime,
  updateMoneyAndStats,
  updateMoney,
  setMoneyAndPassive,
  setReferralCode,
  getFullState
};
