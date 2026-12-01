import http, { getAuthToken, isMockMode } from './http';
import { mockDb } from './mock/mockDb';

export async function fetchWallet() {
  if (isMockMode()) {
    return mockDb.getWallet(getAuthToken());
  }
  return http.get('/wallet');
}