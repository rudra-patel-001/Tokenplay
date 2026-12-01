import http, { getAuthToken, isMockMode } from './http';
import { mockDb } from './mock/mockDb';

export async function fetchReferralInfo() {
  if (isMockMode()) {
    return mockDb.getReferral(getAuthToken());
  }
  return http.get('/referral');
}