/**
 * NexTour API Client with Fetch API
 * Provides unified HTTP request handling with session-cookie authentication,
 * JSON response parsing, error handling, and mock fallbacks when API server is unreachable.
 */

const configuredApiUrl = import.meta.env.VITE_API_BASE_URL
  || (import.meta.env.DEV ? 'http://localhost:5000' : 'https://nextour-1.onrender.com');
export const API_BASE_URL = configuredApiUrl.replace(/\/$/, '');

const getCache = new Map();
const getInflight = new Map();
const GET_CACHE_TTL_MS = 60_000;

const isCacheableGet = (endpoint) =>
  endpoint.startsWith('/trips/explore')
  || endpoint.startsWith('/trips/related/')
  || endpoint.startsWith('/trips/public/')
  || endpoint.startsWith('/destinations');

const invalidateApiCache = (endpoint = '') => {
  for (const key of getCache.keys()) {
    if (!endpoint || endpoint.includes('/trips') && key.includes('/trips')) {
      getCache.delete(key);
    }
  }
};

/**
 * Get stored Auth Token
 */
export const getAuthToken = () => {
  return localStorage.getItem('nextour_token');
};

/**
 * Fetch API Wrapper
 */
export const apiFetch = async (endpoint, options = {}) => {
  const method = String(options.method || 'GET').toUpperCase();
  if (method === 'GET' && isCacheableGet(endpoint)) {
    const cached = getCache.get(endpoint);
    if (cached && cached.expiresAt > Date.now()) return cached.value;
    if (getInflight.has(endpoint)) return getInflight.get(endpoint);
  }

  const token = getAuthToken();
  
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers = {
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    credentials: 'include',
    headers,
  };

  const request = (async () => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const details = Array.isArray(data.errors)
        ? data.errors
          .map((item) => {
            if (typeof item === "string") return item;
            if (!item || typeof item !== "object") return "";
            const field = item.field || item.path || item.param;
            const message = item.message || item.msg;
            if (!message) return "";
            return field ? `${field}: ${message}` : message;
          })
          .filter(Boolean)
          .join("; ")
        : "";
      const error = new Error([data.message, details].filter(Boolean).join(": ") || `API Error: ${response.status} ${response.statusText}`);
      error.status = response.status;
      throw error;
    }

    if (method === 'GET' && isCacheableGet(endpoint)) {
      getCache.set(endpoint, { value: data, expiresAt: Date.now() + GET_CACHE_TTL_MS });
    }
    return data;
  } catch (error) {
    if (error.status !== 401 && error.status !== 403) {
      console.warn(`[API Call Failed: ${endpoint}] - ${error.message}`);
    }
    throw error;
  }
  })();

  if (method === 'GET' && isCacheableGet(endpoint)) {
    getInflight.set(endpoint, request);
    try {
      return await request;
    } finally {
      getInflight.delete(endpoint);
    }
  }
  const result = await request;
  if (method !== 'GET') invalidateApiCache(endpoint);
  return result;
};

/**
 * HTTP Method Helpers
 */
export const api = {
  get: (endpoint, headers = {}) => apiFetch(endpoint, { method: 'GET', headers }),
  post: (endpoint, body, headers = {}) => apiFetch(endpoint, { method: 'POST', body: JSON.stringify(body), headers }),
  put: (endpoint, body, headers = {}) => apiFetch(endpoint, { method: 'PUT', body: JSON.stringify(body), headers }),
  patch: (endpoint, body, headers = {}) => apiFetch(endpoint, { method: 'PATCH', body: JSON.stringify(body), headers }),
  delete: (endpoint, headers = {}) => apiFetch(endpoint, { method: 'DELETE', headers }),
};
