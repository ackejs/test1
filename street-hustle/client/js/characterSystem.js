import { getState, setState } from './state.js';

function calculateTotalBonuses() {
  const { characters } = getState();
  const totals = { tap: 1, passive: 1, business: 1, all: 1 };
  characters.forEach((c) => {
    if (c.bonus_type === 'tap_power') totals.tap += c.bonus_value;
    if (c.bonus_type === 'passive_income') totals.passive += c.bonus_value;
    if (c.bonus_type === 'business_income') totals.business += c.bonus_value;
    if (c.bonus_type === 'all_income') {
      totals.all += c.bonus_value;
      totals.tap += c.bonus_value;
      totals.passive += c.bonus_value;
      totals.business += c.bonus_value;
    }
  });
  return totals;
}

function getCharactersByRarity(rarity) {
  const { characters } = getState();
  return characters.filter((c) => c.rarity === rarity);
}

function renderCharacterCard(char) {
  const card = document.createElement('div');
  card.className = 'card';
  card.style.borderLeft = `4px solid var(--rarity-${char.rarity})`;
  card.innerHTML = `
    <div class="card-header">
      <div>${char.icon} ${char.name}</div>
      <span class="badge">${char.rarity}</span>
    </div>
    <div style="color:#aaa; font-size:12px;">${char.description || ''}</div>
    <div style="margin-top:6px; color:#ffd700; font-weight:700;">+${Math.round(char.bonus_value * 100)}% ${char.bonus_type.replace('_', ' ')}</div>
  `;
  return card;
}

function renderCharacterCollection() {
  const { characters } = getState();
  const grid = document.getElementById('character-grid');
  grid.innerHTML = '';
  if (!characters.length) {
    grid.innerHTML = '<div class="card">No characters yet. Open cases!</div>';
    return;
  }
  characters.forEach((c) => grid.appendChild(renderCharacterCard(c)));
}

function setCharacters(chars) {
  setState({ characters: chars });
  renderCharacterCollection();
}

export { calculateTotalBonuses, getCharactersByRarity, renderCharacterCollection, setCharacters, renderCharacterCard };
