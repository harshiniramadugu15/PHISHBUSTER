import { supabase } from './supabase.js';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

async function getAccessToken() {
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getSession();
    return data?.session?.access_token || null;
  } catch {
    return null;
  }
}

async function apiRequest(path, { method = 'GET', body, requireAuth = false } = {}) {
  const token = await getAccessToken();

  if (requireAuth && !token) {
    throw new Error('Please sign in to access this feature.');
  }

  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      `Could not reach the PhishBuster server (${API_BASE_URL}). Make sure the backend is running.`
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data?.error || `Request failed with status ${response.status}.`);
    error.status = response.status;
    error.code = data?.code;
    error.details = data?.details;
    throw error;
  }

  return data;
}

export const api = {
  health: () => apiRequest('/api/health'),
  analyzeMessage: (payload) =>
    apiRequest('/api/analyze/message', { method: 'POST', body: payload }),
  analyzeEmail: (payload) =>
    apiRequest('/api/analyze/email', { method: 'POST', body: payload }),
  analyzeUrl: (payload) =>
    apiRequest('/api/analyze/url', { method: 'POST', body: payload }),
  getSafetyAdvice: (payload) =>
    apiRequest('/api/advisor/recommend', { method: 'POST', body: payload }),
  getHistory: (params = {}) => {
    const query = new URLSearchParams();
    if (params.module) query.set('module', params.module);
    if (params.risk) query.set('risk', params.risk);
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return apiRequest(`/api/history${qs ? `?${qs}` : ''}`, { requireAuth: true });
  },
  deleteHistoryItem: (id) =>
    apiRequest(`/api/history/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      requireAuth: true,
    }),
};
