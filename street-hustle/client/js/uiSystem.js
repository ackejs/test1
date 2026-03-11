import { ICONS } from '../assets/icons/icons.js';

function initTabs(onTabChange) {
  const navButtons = document.querySelectorAll('#bottom-nav .nav-btn');
  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      switchTab(tab);
      if (onTabChange) onTabChange(tab);
    });
  });

  document.getElementById('nav-tap').innerHTML = ICONS.tap;
  document.getElementById('nav-business').innerHTML = ICONS.business;
  document.getElementById('nav-characters').innerHTML = ICONS.characters;
  document.getElementById('nav-cases').innerHTML = ICONS.cases;
  document.getElementById('nav-leaderboard').innerHTML = ICONS.leaderboard;
  document.getElementById('nav-referral').innerHTML = ICONS.referral;
}

function switchTab(tabName) {
  document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
  document.querySelectorAll('#bottom-nav .nav-btn').forEach((b) => b.classList.remove('active'));
  const tab = document.getElementById(`tab-${tabName}`);
  const nav = document.getElementById(`nav-${tabName}`);
  if (tab) tab.classList.add('active');
  if (nav) nav.classList.add('active');
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 2000);
}

function openModal(contentHtml) {
  const overlay = document.getElementById('modal-overlay');
  overlay.innerHTML = `<div class="modal">${contentHtml}</div>`;
  overlay.classList.remove('hidden');
  overlay.addEventListener('click', closeModal, { once: true });
}

function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.add('hidden');
  overlay.innerHTML = '';
}

let moneyAnim = null;
function updateMoneyDisplay(amount) {
  const el = document.getElementById('money-display');
  const start = Number(el.dataset.value || 0);
  const end = Number(amount || 0);
  const startTime = performance.now();
  const duration = 300;

  if (moneyAnim) cancelAnimationFrame(moneyAnim);

  function step(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const val = start + (end - start) * t;
    el.textContent = `$${formatMoney(val)}`;
    el.dataset.value = val.toFixed(2);
    if (t < 1) moneyAnim = requestAnimationFrame(step);
  }
  moneyAnim = requestAnimationFrame(step);
}

function formatMoney(amount) {
  const num = Number(amount || 0);
  if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
  return Math.floor(num).toString();
}

function showLoading() {
  document.getElementById('loading-screen').classList.remove('hidden');
}

function hideLoading() {
  document.getElementById('loading-screen').classList.add('hidden');
  document.getElementById('game-container').classList.remove('hidden');
}

export { initTabs, switchTab, showToast, openModal, closeModal, updateMoneyDisplay, formatMoney, showLoading, hideLoading };
