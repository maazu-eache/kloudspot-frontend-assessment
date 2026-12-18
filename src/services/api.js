const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://hiring-dev.internal.kloudspot.com';

const TOKEN_STORAGE_KEY = 'ks_crowd_auth_token';
const USER_STORAGE_KEY = 'ks_crowd_auth_user';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

export function getStoredToken() {
  return sessionStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getStoredUser() {
  const raw = sessionStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setAuthSession(token, user) {
  sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearAuthSession() {
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(USER_STORAGE_KEY);
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token && !options.skipAuth) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json().catch(() => null) : null;

  if (response.status === 401 && !options.skipUnauthorizedRedirect) {
    clearAuthSession();
    if (typeof unauthorizedHandler === 'function') {
      unauthorizedHandler();
    }
    throw new Error(payload?.errorMessage || payload?.message || 'Session expired. Please sign in again.');
  }

  if (!response.ok) {
    const message =
      payload?.errorMessage ||
      payload?.message ||
      payload?.error ||
      `Request failed (${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return payload;
}

export async function loginRequest(email, password) {
  return request('/api/auth/login', {
    method: 'POST',
    skipAuth: true,
    skipUnauthorizedRedirect: true,
    body: JSON.stringify({ email, password }),
  });
}

export async function fetchSites() {
  return request('/api/sites', { method: 'GET' });
}

export async function fetchFootfall({ siteId, fromUtc, toUtc }) {
  return request('/api/analytics/footfall', {
    method: 'POST',
    body: JSON.stringify({ siteId, fromUtc, toUtc }),
  });
}

export async function fetchDwell({ siteId, fromUtc, toUtc }) {
  return request('/api/analytics/dwell', {
    method: 'POST',
    body: JSON.stringify({ siteId, fromUtc, toUtc }),
  });
}

export async function fetchOccupancy({ siteId, fromUtc, toUtc }) {
  return request('/api/analytics/occupancy', {
    method: 'POST',
    body: JSON.stringify({ siteId, fromUtc, toUtc }),
  });
}

export async function fetchDemographics({ siteId, fromUtc, toUtc }) {
  return request('/api/analytics/demographics', {
    method: 'POST',
    body: JSON.stringify({ siteId, fromUtc, toUtc }),
  });
}

export async function fetchEntryExit({
  siteId,
  fromUtc,
  toUtc,
  pageSize = 25,
  pageNumber = 1,
}) {
  return request('/api/analytics/entry-exit', {
    method: 'POST',
    body: JSON.stringify({ siteId, fromUtc, toUtc, pageSize, pageNumber }),
  });
}

export async function startSimulation() {
  return request('/api/sim/start', { method: 'GET' });
}

export async function stopSimulation() {
  return request('/api/sim/stop', { method: 'GET' });
}

export { API_BASE_URL };
