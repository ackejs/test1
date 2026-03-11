import { api } from './api.js';
import { getState, setState } from './state.js';
import { renderLeaderboard } from './renderSystem.js';
import { showToast } from './uiSystem.js';

async function loadLeaderboard(type = 'money') {
  const { player } = getState();
  const res = await api.getLeaderboard(type, 50, player.telegram_id);
  if (res.offline || res.error) return showToast('Leaderboard offline', 'info');
  setState({ leaderboard: res.top_players });
  renderLeaderboard(res.top_players);
}

export { loadLeaderboard };
