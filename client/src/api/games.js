import http, { getAuthToken, isMockMode } from './http';
import { mockDb } from './mock/mockDb';
import { mockSocket } from './mock/mockSocket';

export async function startGameSession(gameId, mode = 'paid') {
  if (isMockMode()) {
    return mockDb.startGameSession(getAuthToken(), gameId, mode);
  }
  return http.post(`/games/${gameId}/session/start`, { mode });
}

export async function finishGameSession(gameId, sessionId, score) {
  if (isMockMode()) {
    return mockDb.finishGameSession(getAuthToken(), gameId, sessionId, score);
  }
  return http.post(`/games/${gameId}/session/finish`, { sessionId, score });
}

export async function fetchGameStats() {
  if (isMockMode()) {
    return mockDb.getGameStats(getAuthToken());
  }
  return http.get('/games/stats');
}

export async function fetchDailyBonusStatus() {
  if (isMockMode()) {
    return mockDb.getDailyBonusStatus(getAuthToken());
  }
  return http.get('/wallet/daily-bonus');
}

export async function claimDailyBonus() {
  if (isMockMode()) {
    return mockDb.claimDailyBonus(getAuthToken());
  }
  return http.post('/wallet/daily-bonus/claim');
}

export async function placeGameBet(gameId, payload) {
  if (isMockMode()) {
    return mockDb.placeBet(getAuthToken(), gameId, payload);
  }
  return http.post(`/games/${gameId}/bet`, payload);
}

export async function fetchCurrentRound() {
  if (isMockMode()) {
    return mockSocket.getCurrentRound();
  }
  return http.get('/rounds/current');
}

export function fetchRecentRounds() {
  if (isMockMode()) {
    return mockDb.getRoundHistory();
  }
  return [];
}