const { db } = require('../database/database');

function createReferral(referrerId, referredId) {
  db.prepare(
    'INSERT OR IGNORE INTO referrals (referrer_telegram_id, referred_telegram_id) VALUES (?, ?)'
  ).run(referrerId, referredId);
}

function getReferralStats(referrerId) {
  const total = db.prepare('SELECT COUNT(*) as count FROM referrals WHERE referrer_telegram_id = ?').get(referrerId).count;
  const unclaimed = db.prepare('SELECT COUNT(*) as count FROM referrals WHERE referrer_telegram_id = ? AND bonus_paid = 0').get(referrerId).count;
  return { total, unclaimed };
}

function markReferralsPaid(referrerId) {
  const stmt = db.prepare('UPDATE referrals SET bonus_paid = 1 WHERE referrer_telegram_id = ? AND bonus_paid = 0');
  const info = stmt.run(referrerId);
  return info.changes || 0;
}

function getReferralByCode(code) {
  return db.prepare('SELECT * FROM players WHERE referral_code = ?').get(code);
}

module.exports = {
  createReferral,
  getReferralStats,
  markReferralsPaid,
  getReferralByCode
};
