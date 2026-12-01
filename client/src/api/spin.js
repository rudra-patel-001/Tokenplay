import http, { getAuthToken, isMockMode } from './http';
import { mockDb } from './mock/mockDb';

export async function triggerSpin() {
  if (isMockMode()) {
    return mockDb.spinWheel(getAuthToken());
  }
  return http.post('/spin');
}

export async function fetchSpinStatus() {
  if (isMockMode()) {
    return mockDb.getSpinStatus(getAuthToken());
  }
  return http.get('/spin/status');
}