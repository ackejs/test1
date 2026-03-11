import { getState, setState } from './state.js';
import { api } from './api.js';
import { formatMoney, showToast } from './uiSystem.js';
import { calculateTotalBonuses } from './characterSystem.js';

const PASSIVE_SYNC_MS = 30000;

function calculateCost(baseType, currentLevel) {
  return baseType.base_cost * Math.pow(1.15, currentLevel);
}

function calculateIncome(baseIncome, level, bonuses) {
  const base = baseIncome * Math.pow(1.20, Math.max(0, level - 1));
  const multiplier = bonuses.passive;
  return base * multiplier;
}

function recalcPassiveIncomeLocal() {
  const { businesses, allBusinessTypes } = getState();
  const bonuses = calculateTotalBonuses();
  const typeMap = new Map(allBusinessTypes.map((b) => [b.id, b]));
  let total = 0;
  businesses.forEach((pb) => {
    const bt = typeMap.get(pb.business_type_id);
    if (!bt) return;
    total += bt.base_income * pb.quantity * Math.pow(1.20, Math.max(0, pb.level - 1));
  });
  total *= bonuses.passive;
  const { player } = getState();
  setState({ player: { ...player, passive_income: total } });
}

function renderBusinessList() {
  const { businesses, allBusinessTypes } = getState();
  const list = document.getElementById('business-list');
  list.innerHTML = '';

  const ownedMap = new Map(businesses.map((b) => [b.business_type_id, b]));
  allBusinessTypes.forEach((bt) => {
    const owned = ownedMap.get(bt.id);
    const level = owned ? owned.level : 0;
    const cost = calculateCost(bt, level);
    const card = document.createElement('div');
    card.className = 'card';
    card.style.borderLeft = `4px solid ${owned ? '#00ff88' : '#555'}`;
    card.innerHTML = `
      <div class="card-header">
        <div>${bt.icon} ${bt.name}</div>
        <div>$${formatMoney(cost)}</div>
      </div>
      <div style="color:#aaa; font-size:12px;">${bt.description || ''}</div>
      <div style="margin-top:8px; display:flex; gap:8px;">
        <button class="button" data-buy="${bt.id}">${owned ? 'Buy More' : 'Buy'}</button>
        <button class="button" data-upgrade="${bt.id}" ${owned ? '' : 'disabled'}>Upgrade</button>
      </div>
      <div style="margin-top:6px; color:#ffd700;">Level: ${owned ? owned.level : 0}</div>
    `;
    list.appendChild(card);
  });

  list.querySelectorAll('[data-buy]').forEach((btn) => {
    btn.addEventListener('click', () => buyBusiness(Number(btn.dataset.buy)));
  });
  list.querySelectorAll('[data-upgrade]').forEach((btn) => {
    btn.addEventListener('click', () => upgradeBusiness(Number(btn.dataset.upgrade)));
  });
}

async function buyBusiness(businessTypeId) {
  const { player } = getState();
  const res = await api.buyBusiness(player.telegram_id, businessTypeId);
  if (res.offline) return showToast('Offline. Purchase queued locally.', 'info');
  if (res.error) return showToast('Purchase failed', 'error');

  const { businesses } = getState();
  const existing = businesses.filter((b) => b.business_type_id !== businessTypeId);
  existing.push(res.business_state);
  setState({ player: { ...player, money: res.new_money, passive_income: res.new_passive_income }, businesses: existing });
  renderBusinessList();
}

async function upgradeBusiness(businessTypeId) {
  const { player } = getState();
  const res = await api.upgradeBusiness(player.telegram_id, businessTypeId);
  if (res.offline) return showToast('Offline. Upgrade queued locally.', 'info');
  if (res.error) return showToast('Upgrade failed', 'error');

  const { businesses } = getState();
  const updated = businesses.map((b) => (b.business_type_id === businessTypeId ? { ...b, level: res.new_level } : b));
  setState({ player: { ...player, money: res.new_money }, businesses: updated });
  recalcPassiveIncomeLocal();
  renderBusinessList();
}

function startPassiveIncomeLoop() {
  setInterval(async () => {
    const state = getState();
    const income = state.player.passive_income || 0;
    if (income <= 0) return;

    const newMoney = state.player.money + income;
    setState({ player: { ...state.player, money: newMoney } });

    if (Date.now() - state.lastSyncTime > PASSIVE_SYNC_MS) {
      const res = await api.syncMoney(state.player.telegram_id, newMoney, state.player.passive_income);
      if (!res.offline && !res.error) {
        setState({ player: { ...state.player, money: res.server_money }, lastSyncTime: Date.now(), isOnline: true });
      }
    }
  }, 1000);
}

export { renderBusinessList, buyBusiness, upgradeBusiness, calculateCost, calculateIncome, startPassiveIncomeLoop, recalcPassiveIncomeLocal };
