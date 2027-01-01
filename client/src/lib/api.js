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

/**
 * Sends text fields + optional screenshot files as multipart/form-data
 * using XMLHttpRequest so we can report real upload progress.
 */
async function apiMultipartRequest(path, fields, screenshots = [], onProgress) {
  const token = await getAccessToken();
  const formData = new FormData();

  Object.entries(fields || {}).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, String(value));
    }
  });

  screenshots.forEach((file) => {
    formData.append('screenshots', file);
  });

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_BASE_URL}${path}`);

    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === 'function') {
        const percent = Math.round((event.loaded / event.total) * 65);
        onProgress(percent, 'Uploading screenshot(s)…');
      }
    };

    xhr.upload.onload = () => {
      if (typeof onProgress === 'function') {
        onProgress(78, 'Running OCR & multimodal threat analysis…');
      }
    };

    xhr.onerror = () => {
      reject(
        new Error(
          `Could not reach the PhishBuster server (${API_BASE_URL}). Make sure the backend is running.`
        )
      );
    };

    xhr.onload = () => {
      let data = {};
      try {
        data = JSON.parse(xhr.responseText || '{}');
      } catch {
        data = {};
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        if (typeof onProgress === 'function') {
          onProgress(100, 'Analysis complete');
        }
        resolve(data);
      } else {
        const error = new Error(data?.error || `Request failed with status ${xhr.status}.`);
        error.status = xhr.status;
        error.code = data?.code;
        reject(error);
      }
    };

    xhr.send(formData);
  });
}

function submitWithOptionalScreenshots(path, payload, screenshots = [], onProgress) {
  if (Array.isArray(screenshots) && screenshots.length > 0) {
    return apiMultipartRequest(path, payload, screenshots, onProgress);
  }
  return apiRequest(path, { method: 'POST', body: payload });
}

export const api = {
  health: () => apiRequest('/api/health'),
  analyzeMessage: (payload, screenshots, onProgress) =>
    submitWithOptionalScreenshots('/api/analyze/message', payload, screenshots, onProgress),
  analyzeEmail: (payload, screenshots, onProgress) =>
    submitWithOptionalScreenshots('/api/analyze/email', payload, screenshots, onProgress),
  analyzeUrl: (payload, screenshots, onProgress) =>
    submitWithOptionalScreenshots('/api/analyze/url', payload, screenshots, onProgress),
  getSafetyAdvice: (payload, screenshots, onProgress) =>
    submitWithOptionalScreenshots('/api/advisor/recommend', payload, screenshots, onProgress),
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
