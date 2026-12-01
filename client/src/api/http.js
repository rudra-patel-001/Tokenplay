import axios from 'axios';

const TOKEN_KEY = 'tp_session_token';
let inMemoryToken = null;

export function setAuthToken(token) {
  inMemoryToken = token || null;
  if (token) {
    sessionStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_KEY);
  }
}

export function getAuthToken() {
  if (inMemoryToken) return inMemoryToken;
  const stored = sessionStorage.getItem(TOKEN_KEY);
  if (stored) {
    inMemoryToken = stored;
  }
  return inMemoryToken;
}

export const isMockMode = () =>
  String(import.meta.env.VITE_USE_MOCK ?? 'true').toLowerCase() === 'true';

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

http.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      setAuthToken(null);
      window.dispatchEvent(new CustomEvent('auth:expired'));
    }
    const message =
      error.response?.data?.message ||
      error.message ||
      'Network error. Please try again.';
    return Promise.reject(new Error(message));
  }
);

export default http;