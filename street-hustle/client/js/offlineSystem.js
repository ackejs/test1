import { MAX_OFFLINE_HOURS } from './config.js';
import { openModal } from './uiSystem.js';

function calculateOfflineEarnings(lastLoginTime, passiveIncome) {
  const elapsed = Math.max(0, Math.floor(Date.now() / 1000) - lastLoginTime);
  const capped = Math.min(elapsed, MAX_OFFLINE_HOURS * 3600);
  return capped * passiveIncome;
}

function showOfflineEarningsModal(amount) {
  if (!amount || amount <= 0) return;
  openModal(`<h3>Welcome back!</h3><p>You earned $${Math.floor(amount)} while away.</p>`);
}

export { calculateOfflineEarnings, showOfflineEarningsModal };
