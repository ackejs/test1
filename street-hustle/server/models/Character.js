const { db } = require('../database/database');

function getDefinitions() {
  return db.prepare('SELECT * FROM character_definitions ORDER BY id ASC').all();
}

function getPlayerCharacters(telegramId) {
  return db.prepare(
    'SELECT pc.*, cd.name, cd.rarity, cd.bonus_type, cd.bonus_value, cd.description, cd.icon FROM player_characters pc JOIN character_definitions cd ON pc.character_id = cd.id WHERE pc.telegram_id = ?'
  ).all(telegramId);
}

function hasCharacter(telegramId, characterId) {
  return db.prepare('SELECT 1 FROM player_characters WHERE telegram_id = ? AND character_id = ?').get(telegramId, characterId);
}

function addCharacter(telegramId, characterId) {
  db.prepare('INSERT INTO player_characters (telegram_id, character_id) VALUES (?, ?)').run(telegramId, characterId);
}

module.exports = {
  getDefinitions,
  getPlayerCharacters,
  hasCharacter,
  addCharacter
};
