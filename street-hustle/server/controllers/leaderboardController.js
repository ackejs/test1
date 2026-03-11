const { validationResult } = require('express-validator');
const { db } = require('../database/database');

async function getLeaderboard(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Invalid input', details: errors.array() });

  const type = req.query.type || 'money';
  const limit = Math.min(50, Math.max(1, Number(req.query.limit || 50)));
  const telegramId = req.query.telegram_id || null;

  const column = type === 'level' ? 'level' : type === 'passive_income' ? 'passive_income' : 'money';
  const topPlayers = db.prepare(`SELECT telegram_id, username, money, level, passive_income FROM players ORDER BY ${column} DESC LIMIT ?`).all(limit);

  let myRank = null;
  if (telegramId) {
    const higher = db.prepare(`SELECT COUNT(*) as count FROM players WHERE ${column} > (SELECT ${column} FROM players WHERE telegram_id = ?)` ).get(telegramId);
    if (higher) myRank = higher.count + 1;
  }

  return res.json({ top_players: topPlayers, my_rank: myRank });
}

module.exports = { getLeaderboard };
