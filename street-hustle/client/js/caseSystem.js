import { CASE_COSTS } from './config.js';
import { api } from './api.js';
import { getState, setState } from './state.js';
import { openModal, showToast } from './uiSystem.js';
import { renderCharacterCollection } from './characterSystem.js';

function renderCasesUI() {
  const list = document.getElementById('case-list');
  list.innerHTML = '';
  ['common', 'rare', 'epic'].forEach((type) => {
    const card = document.createElement('div');
    card.className = 'case-card';
    card.innerHTML = `
      <div class="card-header"><strong>${type.toUpperCase()} Case</strong><span>$${CASE_COSTS[type]}</span></div>
      <div style="color:#aaa; font-size:12px; margin-top:6px;">Tap to open and get a character.</div>
      <button class="button" data-case="${type}" style="margin-top:10px;">Open</button>
    `;
    list.appendChild(card);
  });
  list.querySelectorAll('[data-case]').forEach((btn) => btn.addEventListener('click', () => openCase(btn.dataset.case)));
}

async function openCase(caseType) {
  const { player } = getState();
  const res = await api.openCase(player.telegram_id, caseType);
  if (res.offline) return showToast('Offline. Cannot open case.', 'error');
  if (res.error) return showToast('Not enough money', 'error');

  animateCaseOpening(res.character_obtained, res.is_duplicate);
  setState({ player: { ...player, money: player.money - res.money_spent }, characters: [...getState().characters, res.character_obtained] });
  renderCharacterCollection();
}

function animateCaseOpening(character, isDuplicate) {
  openModal(`<div style="font-size:18px; margin-bottom:8px;">Opening...</div><div class="badge">${character.rarity}</div>`);
  setTimeout(() => showCharacterObtainedModal(character, isDuplicate), 2000);
}

function showCharacterObtainedModal(character, isDuplicate) {
  const glow = character.rarity === 'legendary' ? 'animation: rarity-glow 2s infinite;' : '';
  openModal(`
    <div style="font-size:40px; ${glow}">${character.icon}</div>
    <h3>${character.name}</h3>
    <div class="badge">${character.rarity}</div>
    <div style="margin-top:8px; color:#aaa;">${character.description || ''}</div>
    <div style="margin-top:8px; color:#ffd700; font-weight:700;">+${Math.round(character.bonus_value * 100)}% ${character.bonus_type.replace('_', ' ')}</div>
    ${isDuplicate ? '<div style="margin-top:8px; color:#ff9800;">Duplicate!</div>' : ''}
  `);
}

export { renderCasesUI, openCase, animateCaseOpening, showCharacterObtainedModal };
