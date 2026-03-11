CREATE TABLE IF NOT EXISTS players (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id TEXT UNIQUE NOT NULL,
  username TEXT DEFAULT 'Anonymous',
  money REAL DEFAULT 0,
  total_money_earned REAL DEFAULT 0,
  tap_power INTEGER DEFAULT 5,
  passive_income REAL DEFAULT 0,
  level INTEGER DEFAULT 1,
  experience INTEGER DEFAULT 0,
  referral_code TEXT UNIQUE,
  referred_by TEXT,
  last_login_time INTEGER DEFAULT 0,
  created_at INTEGER DEFAULT (strftime('%s','now'))
);

CREATE TABLE IF NOT EXISTS business_types (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  base_cost INTEGER NOT NULL,
  base_income REAL NOT NULL,
  upgrade_multiplier REAL DEFAULT 1.15,
  icon TEXT DEFAULT '🏢',
  description TEXT
);

CREATE TABLE IF NOT EXISTS player_businesses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id TEXT NOT NULL,
  business_type_id INTEGER NOT NULL,
  level INTEGER DEFAULT 1,
  quantity INTEGER DEFAULT 1,
  purchased_at INTEGER DEFAULT (strftime('%s','now')),
  FOREIGN KEY (telegram_id) REFERENCES players(telegram_id),
  FOREIGN KEY (business_type_id) REFERENCES business_types(id),
  UNIQUE(telegram_id, business_type_id)
);

CREATE TABLE IF NOT EXISTS character_definitions (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  rarity TEXT CHECK(rarity IN ('common','rare','epic','legendary')) DEFAULT 'common',
  bonus_type TEXT NOT NULL,
  bonus_value REAL NOT NULL,
  description TEXT,
  icon TEXT DEFAULT '👤'
);

CREATE TABLE IF NOT EXISTS player_characters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_id TEXT NOT NULL,
  character_id INTEGER NOT NULL,
  obtained_at INTEGER DEFAULT (strftime('%s','now')),
  FOREIGN KEY (telegram_id) REFERENCES players(telegram_id),
  FOREIGN KEY (character_id) REFERENCES character_definitions(id)
);

CREATE TABLE IF NOT EXISTS referrals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  referrer_telegram_id TEXT NOT NULL,
  referred_telegram_id TEXT NOT NULL,
  bonus_paid INTEGER DEFAULT 0,
  created_at INTEGER DEFAULT (strftime('%s','now')),
  UNIQUE(referred_telegram_id)
);
