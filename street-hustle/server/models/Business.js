const { db } = require('../database/database');

function getBusinessTypes() {
  return db.prepare('SELECT * FROM business_types ORDER BY id ASC').all();
}

function getPlayerBusinesses(telegramId) {
  return db.prepare('SELECT * FROM player_businesses WHERE telegram_id = ?').all(telegramId);
}

function getPlayerBusiness(telegramId, businessTypeId) {
  return db.prepare('SELECT * FROM player_businesses WHERE telegram_id = ? AND business_type_id = ?').get(telegramId, businessTypeId);
}

function upsertPlayerBusiness(telegramId, businessTypeId) {
  const existing = getPlayerBusiness(telegramId, businessTypeId);
  if (existing) {
    db.prepare('UPDATE player_businesses SET quantity = quantity + 1 WHERE id = ?').run(existing.id);
    return getPlayerBusiness(telegramId, businessTypeId);
  }
  db.prepare(
    'INSERT INTO player_businesses (telegram_id, business_type_id, level, quantity) VALUES (?, ?, 1, 1)'
  ).run(telegramId, businessTypeId);
  return getPlayerBusiness(telegramId, businessTypeId);
}

function upgradePlayerBusiness(telegramId, businessTypeId) {
  db.prepare('UPDATE player_businesses SET level = level + 1 WHERE telegram_id = ? AND business_type_id = ?').run(telegramId, businessTypeId);
  return getPlayerBusiness(telegramId, businessTypeId);
}

module.exports = {
  getBusinessTypes,
  getPlayerBusinesses,
  getPlayerBusiness,
  upsertPlayerBusiness,
  upgradePlayerBusiness
};
