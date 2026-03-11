const state = {
  telegramUser: null,
  player: {
    telegram_id: null,
    username: '',
    money: 0,
    tap_power: 5,
    passive_income: 0,
    level: 1,
    experience: 0
  },
  businesses: [],
  allBusinessTypes: [],
  characters: [],
  allCharacterDefs: [],
  leaderboard: [],
  referralInfo: null,
  pendingTaps: 0,
  lastSyncTime: Date.now(),
  isOnline: true
};

const listeners = new Set();

function saveState() {
  const payload = {
    player: state.player,
    businesses: state.businesses,
    characters: state.characters,
    lastSyncTime: state.lastSyncTime
  };
  localStorage.setItem('street_hustle_state', JSON.stringify(payload));
}

function loadState() {
  const raw = localStorage.getItem('street_hustle_state');
  if (!raw) return;
  try {
    const parsed = JSON.parse(raw);
    setState(parsed, true);
  } catch (_) {
    return;
  }
}

function setState(partial, silent = false) {
  if (partial.player) state.player = { ...state.player, ...partial.player };
  if (partial.telegramUser !== undefined) state.telegramUser = partial.telegramUser;
  if (partial.businesses) state.businesses = partial.businesses;
  if (partial.allBusinessTypes) state.allBusinessTypes = partial.allBusinessTypes;
  if (partial.characters) state.characters = partial.characters;
  if (partial.allCharacterDefs) state.allCharacterDefs = partial.allCharacterDefs;
  if (partial.leaderboard) state.leaderboard = partial.leaderboard;
  if (partial.referralInfo !== undefined) state.referralInfo = partial.referralInfo;
  if (partial.pendingTaps !== undefined) state.pendingTaps = partial.pendingTaps;
  if (partial.lastSyncTime !== undefined) state.lastSyncTime = partial.lastSyncTime;
  if (partial.isOnline !== undefined) state.isOnline = partial.isOnline;
  saveState();
  if (!silent) listeners.forEach((l) => l(state));
}

function getState() {
  return state;
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export { setState, getState, subscribe, loadState };
