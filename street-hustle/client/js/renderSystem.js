import { updateMoneyDisplay, formatMoney } from './uiSystem.js';

function renderHeader(player) {
  document.getElementById('username').textContent = player.username || 'Anonymous';
  updateMoneyDisplay(player.money);
  const exp = player.experience || 0;
  const percent = ((exp % 1000) / 1000) * 100;
  document.getElementById('level-fill').style.width = `${percent}%`;
}

function renderLeaderboard(data) {
  const list = document.getElementById('leaderboard-list');
  list.innerHTML = '';
  data.forEach((p, idx) => {
    const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}.`;
    const row = document.createElement('div');
    row.className = 'card';
    row.innerHTML = `<div class="card-header"><div>${medal} ${p.username || 'Anonymous'}</div><div>$${formatMoney(p.money)}</div></div>`;
    list.appendChild(row);
  });
}

function renderReferralPage(info) {
  const container = document.getElementById('referral-content');
  const link = info.link || '';
  container.innerHTML = `
    <div class="card">
      <div class="card-header"><strong>Your Referral</strong><span class="badge">${info.total_referrals} friends</span></div>
      <p>Share this link to earn bonuses.</p>
      <input id="ref-link" value="${link}" readonly style="width:100%;padding:8px;border-radius:8px;background:#111;border:1px solid #222;color:#fff;" />
      <button id="copy-ref" class="button" style="margin-top:8px;">Copy Link</button>
      <button id="claim-ref" class="button" style="margin-top:8px;">Claim Bonus</button>
      <div style="margin-top:8px;color:#aaa;">Total bonus earned: $${formatMoney(info.total_bonus_earned)}</div>
    </div>
  `;
}

export { renderHeader, renderLeaderboard, renderReferralPage };
