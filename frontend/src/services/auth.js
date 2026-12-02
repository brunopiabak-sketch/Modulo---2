import { request } from './api';

export function login(email, password) {
  return request('/auth/login', { method: 'POST', body: { email, password } });
}

export function getCurrentUser({ signal } = {}) {
  return request('/auth/me', { signal });
}
