import { BASE_API_URL } from './config.js';

async function request(path, options = {}) {
  const initData = window.Telegram?.WebApp?.initData || '';
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (initData) headers['x-telegram-init-data'] = initData;

  try {
    const res = await fetch(`${BASE_API_URL}${path}`, { ...options, headers });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Request failed');
    return json;
  } catch (_) {
    return { error: true, offline: true };
  }
}

export const api = {
  initPlayer: (telegramId, username, referralCode) =>
    request('/player/init', {
      method: 'POST',
      body: JSON.stringify({ telegram_id: telegramId, username, referral_code: referralCode })
    }),
  getPlayer: (telegramId) => request(`/player/${telegramId}`),
  sendTaps: (telegramId, taps) =>
    request(`/player/${telegramId}/tap`, { method: 'POST', body: JSON.stringify({ taps, telegram_id: telegramId }) }),
  syncMoney: (telegramId, money, passiveIncome) =>
    request(`/player/${telegramId}/sync`, {
      method: 'POST',
      body: JSON.stringify({ telegram_id: telegramId, money, passive_income: passiveIncome, last_active: Date.now() })
    }),
  getBusinessTypes: () => request('/business/types'),
  buyBusiness: (telegramId, businessTypeId) =>
    request('/business/buy', { method: 'POST', body: JSON.stringify({ telegram_id: telegramId, business_type_id: businessTypeId }) }),
  upgradeBusiness: (telegramId, businessTypeId) =>
    request('/business/upgrade', { method: 'POST', body: JSON.stringify({ telegram_id: telegramId, business_type_id: businessTypeId }) }),
  getCharacterDefinitions: () => request('/character/definitions'),
  openCase: (telegramId, caseType) =>
    request('/character/open-case', { method: 'POST', body: JSON.stringify({ telegram_id: telegramId, case_type: caseType }) }),
  getLeaderboard: (type, limit, telegramId) =>
    request(`/leaderboard?type=${type}&limit=${limit}&telegram_id=${telegramId}`),
  getReferralInfo: (telegramId) => request(`/referral/${telegramId}`),
  claimReferralBonus: (telegramId) => request('/referral/claim', { method: 'POST', body: JSON.stringify({ telegram_id: telegramId }) })
};
