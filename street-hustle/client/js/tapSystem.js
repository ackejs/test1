import { getState, setState } from './state.js';
import { api } from './api.js';
import { TAP_BATCH_SIZE } from './config.js';
import { spawnFloatingText, animateTapRipple } from './animationSystem.js';
import { showToast } from './uiSystem.js';
import { calculateTotalBonuses } from './characterSystem.js';

const DOUBLE_TAP_WINDOW_MS = 300;
const DOUBLE_TAP_MULTIPLIER = 2;
const DEFAULT_TAP_POWER = 5;
const LEVEL_TAP_BONUS = 1;

let lastTapTime = 0;

function initTapSystem() {
  const btn = document.getElementById('tap-button');
  btn.addEventListener('pointerdown', (e) => handleTap(e));
  updateTapPowerDisplay();
}

function updateTapPowerDisplay() {
  const { player } = getState();
  document.getElementById('tap-power').textContent = `Tap Power: ${player.tap_power}`;
}

function handleTap(e) {
  const now = Date.now();
  const isDouble = now - lastTapTime < DOUBLE_TAP_WINDOW_MS;
  lastTapTime = now;

  const { player } = getState();
  const bonuses = calculateTotalBonuses();
  const multiplier = bonuses.tap * (isDouble ? DOUBLE_TAP_MULTIPLIER : 1);
  const gain = player.tap_power * multiplier;

  setState({ player: { ...player, money: player.money + gain }, pendingTaps: getState().pendingTaps + 1 });

  const rect = e.currentTarget.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  animateTapRipple(x, y);
  spawnFloatingText(x + 20, y, `+${Math.floor(gain)}`);

  if (window.Telegram?.WebApp?.HapticFeedback) {
    window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
  }

  if (getState().pendingTaps >= TAP_BATCH_SIZE) flushTaps();
}

async function flushTaps() {
  const state = getState();
  if (!state.player.telegram_id) return;
  const tapsToSend = state.pendingTaps;
  if (tapsToSend <= 0) return;

  setState({ pendingTaps: 0 });
  const res = await api.sendTaps(state.player.telegram_id, tapsToSend);
  if (res.offline || res.error) {
    showToast('Offline. Taps saved locally.', 'info');
    setState({ pendingTaps: tapsToSend });
    return;
  }

  const newTapPower = DEFAULT_TAP_POWER + (res.new_level - 1) * LEVEL_TAP_BONUS;
  setState({ player: { ...state.player, money: res.new_money, level: res.new_level, tap_power: newTapPower } });
  updateTapPowerDisplay();
}

export { initTapSystem, updateTapPowerDisplay, flushTaps };
