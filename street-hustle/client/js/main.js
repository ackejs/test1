import { api } from './api.js';
import { setState, getState, subscribe, loadState } from './state.js';
import { initTabs, showToast, hideLoading } from './uiSystem.js';
import { renderHeader } from './renderSystem.js';
import { setupCanvas, gameAnimationLoop } from './animationSystem.js';
import { initTapSystem, updateTapPowerDisplay } from './tapSystem.js';
import { renderBusinessList, startPassiveIncomeLoop, recalcPassiveIncomeLocal } from './businessSystem.js';
import { renderCharacterCollection, setCharacters } from './characterSystem.js';
import { renderCasesUI } from './caseSystem.js';
import { loadLeaderboard } from './leaderboardSystem.js';
import { loadReferralInfo } from './referralSystem.js';
import { showOfflineEarningsModal } from './offlineSystem.js';

async function init() {
  const tg = window.Telegram?.WebApp;
  if (tg) {
    tg.ready();
    tg.expand();
    tg.setHeaderColor('#0a0a0f');
  }

  const urlParams = new URLSearchParams(window.location.search);
  const referral = urlParams.get('ref');

  const fallbackUser = { id: 12345, username: 'TestUser' };
  const user = tg?.initDataUnsafe?.user || fallbackUser;

  setState({ telegramUser: user, player: { telegram_id: String(user.id), username: user.username || 'Anonymous' } });

  const initRes = await api.initPlayer(String(user.id), user.username, referral);
  if (initRes.offline || initRes.error) {
    loadState();
    showToast('Offline mode enabled', 'info');
  } else {
    setState({
      player: initRes.player,
      businesses: initRes.businesses || [],
      characters: initRes.characters || [],
      isOnline: true
    });
    if (initRes.offline_earnings_gained > 0) showOfflineEarningsModal(initRes.offline_earnings_gained);
  }

  const [businessTypes, charDefs] = await Promise.all([api.getBusinessTypes(), api.getCharacterDefinitions()]);
  if (!businessTypes.offline && !businessTypes.error) setState({ allBusinessTypes: businessTypes });
  if (!charDefs.offline && !charDefs.error) setState({ allCharacterDefs: charDefs });

  setupCanvas();
  initTapSystem();
  renderCasesUI();
  renderBusinessList();
  renderCharacterCollection();
  recalcPassiveIncomeLocal();
  startPassiveIncomeLoop();
  gameAnimationLoop();

  initTabs((tab) => {
    if (tab === 'leaderboard') loadLeaderboard('money');
    if (tab === 'referral') loadReferralInfo();
  });

  subscribe((state) => {
    renderHeader(state.player);
    document.getElementById('passive-income').textContent = `Passive: $${Math.floor(state.player.passive_income)} /s`;
    updateTapPowerDisplay();
  });

  hideLoading();
  renderHeader(getState().player);
}

init();
