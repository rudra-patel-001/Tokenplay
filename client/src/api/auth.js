import http, { getAuthToken, isMockMode } from './http';
import { mockDb } from './mock/mockDb';

export async function registerUser(payload) {
  if (isMockMode()) {
    return mockDb.register(payload);
  }
  return http.post('/auth/register', payload);
}

export async function loginUser(payload) {
  if (isMockMode()) {
    return mockDb.login(payload);
  }
  return http.post('/auth/login', payload);
}

export async function fetchCurrentUser() {
  if (isMockMode()) {
    return mockDb.getMe(getAuthToken());
  }
  return http.get('/auth/me');
}