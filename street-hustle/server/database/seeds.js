const BUSINESS_TYPES = [
  { id: 1, name: 'Street Dealer', base_cost: 100, base_income: 2, icon: '💊', description: 'Quick cash from small sales.' },
  { id: 2, name: 'Stolen Goods Shop', base_cost: 500, base_income: 10, icon: '📦', description: 'Move hot items fast.' },
  { id: 3, name: 'Underground Bar', base_cost: 5000, base_income: 50, icon: '🍺', description: 'Night crowd brings steady tips.' },
  { id: 4, name: 'Night Club', base_cost: 50000, base_income: 200, icon: '🎵', description: 'VIP tables mean big profit.' },
  { id: 5, name: 'Casino', base_cost: 500000, base_income: 1000, icon: '🎰', description: 'House always wins.' },
  { id: 6, name: 'Money Laundering', base_cost: 5000000, base_income: 8000, icon: '💰', description: 'Clean money, dirty margins.' },
  { id: 7, name: 'Crypto Farm', base_cost: 50000000, base_income: 50000, icon: '⛏️', description: 'Hash power turns into stacks.' }
];

const CHARACTER_DEFS = [
  { id: 1, name: 'Street Kid', rarity: 'common', bonus_type: 'tap_power', bonus_value: 0.10, description: 'Fast hands on the street.', icon: '🧒' },
  { id: 2, name: 'Pickpocket', rarity: 'common', bonus_type: 'tap_power', bonus_value: 0.15, description: 'Light fingers, heavier wallet.', icon: '🧤' },
  { id: 3, name: 'Hacker', rarity: 'rare', bonus_type: 'passive_income', bonus_value: 0.10, description: 'Automation boosts idle gains.', icon: '💻' },
  { id: 4, name: 'Manager', rarity: 'rare', bonus_type: 'business_income', bonus_value: 0.15, description: 'Optimizes operations.', icon: '📋' },
  { id: 5, name: 'Corrupt Cop', rarity: 'epic', bonus_type: 'all_income', bonus_value: 0.20, description: 'Protection for a price.', icon: '🚓' },
  { id: 6, name: 'Crime Boss', rarity: 'epic', bonus_type: 'tap_power', bonus_value: 0.25, description: 'Commanding presence.', icon: '🕴️' },
  { id: 7, name: 'Cartel Leader', rarity: 'legendary', bonus_type: 'all_income', bonus_value: 0.50, description: 'Empire-scale profits.', icon: '👑' },
  { id: 8, name: 'El Padrino', rarity: 'legendary', bonus_type: 'passive_income', bonus_value: 0.75, description: 'Master of steady revenue.', icon: '🎩' }
];

function seed(db) {
  const insertBusiness = db.prepare(
    'INSERT OR IGNORE INTO business_types (id, name, base_cost, base_income, icon, description) VALUES (@id, @name, @base_cost, @base_income, @icon, @description)'
  );
  const insertCharacter = db.prepare(
    'INSERT OR IGNORE INTO character_definitions (id, name, rarity, bonus_type, bonus_value, description, icon) VALUES (@id, @name, @rarity, @bonus_type, @bonus_value, @description, @icon)'
  );

  const trx = db.transaction(() => {
    BUSINESS_TYPES.forEach((b) => insertBusiness.run(b));
    CHARACTER_DEFS.forEach((c) => insertCharacter.run(c));
  });
  trx();
}

module.exports = { seed };
