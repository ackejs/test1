const crypto = require('crypto');

function parseInitData(initData) {
  const params = new URLSearchParams(initData);
  const data = {};
  for (const [key, value] of params.entries()) {
    data[key] = value;
  }
  return data;
}

function buildDataCheckString(data) {
  return Object.keys(data)
    .filter((k) => k !== 'hash')
    .sort()
    .map((k) => `${k}=${data[k]}`)
    .join('\n');
}

function verifyInitData(initData, botToken) {
  const data = parseInitData(initData);
  const hash = data.hash;
  if (!hash) return false;
  const secret = crypto.createHash('sha256').update(botToken).digest();
  const checkString = buildDataCheckString(data);
  const hmac = crypto.createHmac('sha256', secret).update(checkString).digest('hex');
  return hmac === hash;
}

function sanitizeTelegramId(raw) {
  if (raw === undefined || raw === null) return null;
  const str = String(raw).trim();
  if (!/^\d+$/.test(str)) return null;
  return str;
}

function validateTelegramUser(req, res, next) {
  const env = process.env.NODE_ENV || 'development';
  const rawId = req.params.telegram_id || req.body.telegram_id;
  const telegramId = sanitizeTelegramId(rawId);
  if (!telegramId) return res.status(400).json({ error: 'Invalid telegram_id' });
  req.telegramId = telegramId;

  if (env === 'development') return next();

  const initData = req.headers['x-telegram-init-data'] || req.body.initData;
  if (!initData) return res.status(401).json({ error: 'Missing initData' });
  if (!verifyInitData(initData, process.env.TELEGRAM_BOT_TOKEN || '')) {
    return res.status(401).json({ error: 'Invalid initData signature' });
  }

  const data = parseInitData(initData);
  if (data.user) {
    try {
      const user = JSON.parse(data.user);
      if (String(user.id) !== telegramId) {
        return res.status(401).json({ error: 'Telegram user mismatch' });
      }
    } catch (_) {
      return res.status(401).json({ error: 'Invalid user payload' });
    }
  }

  return next();
}

module.exports = { validateTelegramUser, sanitizeTelegramId };
