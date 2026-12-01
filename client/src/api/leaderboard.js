import http, { getAuthToken, isMockMode } from './http';
import { mockDb } from './mock/mockDb';

export async function fetchLeaderboard(period = 'daily') {
  if (isMockMode()) {
    return mockDb.getLeaderboard(getAuthToken(), period);
  }
  return http.get('/leaderboard', { params: { period } });
}