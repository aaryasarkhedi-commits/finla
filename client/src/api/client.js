const SESSION_KEY = 'offroot_session_id';
const PORTAL_TOKEN_KEY = 'offroot_portal_token';

export function getSessionId() {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = 'or-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export function getPortalToken() {
  return sessionStorage.getItem(PORTAL_TOKEN_KEY) || '';
}

export function setPortalToken(token) {
  sessionStorage.setItem(PORTAL_TOKEN_KEY, token);
}

export function clearPortalToken() {
  sessionStorage.removeItem(PORTAL_TOKEN_KEY);
}

export async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-session-id': getSessionId(),
      ...(options.headers || {})
    }
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function portalFetch(url, options = {}) {
  const token = getPortalToken();
  return apiFetch(url, {
    ...options,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
}

export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  }).format(Number(amount) || 0);
}
