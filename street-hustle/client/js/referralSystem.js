import { api } from './api.js';
import { getState, setState } from './state.js';
import { renderReferralPage } from './renderSystem.js';
import { showToast } from './uiSystem.js';

function buildReferralLink(code) {
  const base = window.location.origin + window.location.pathname;
  return `${base}?ref=${code}`;
}

async function loadReferralInfo() {
  const { player } = getState();
  const res = await api.getReferralInfo(player.telegram_id);
  if (res.offline || res.error) return showToast('Referral offline', 'info');
  const info = { ...res, link: buildReferralLink(res.referral_code) };
  setState({ referralInfo: info });
  renderReferralPage(info);
  attachReferralActions(info);
}

function attachReferralActions(info) {
  const copyBtn = document.getElementById('copy-ref');
  const claimBtn = document.getElementById('claim-ref');
  const input = document.getElementById('ref-link');

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      input.select();
      document.execCommand('copy');
      showToast('Referral link copied');
    });
  }

  if (claimBtn) {
    claimBtn.addEventListener('click', async () => {
      const { player } = getState();
      const res = await api.claimReferralBonus(player.telegram_id);
      if (res.offline || res.error) return showToast('Claim failed', 'error');
      showToast(`Claimed $${res.bonus_paid}`);
      loadReferralInfo();
    });
  }
}

export { loadReferralInfo };
