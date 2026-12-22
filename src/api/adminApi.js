const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// In-memory + sessionStorage fallback for the non-secret double-submit CSRF token
// when frontend & backend are on separate Render domains (auth JWTs remain httpOnly cookies only).
const CSRF_STORAGE_KEY = 'ecell_csrf_token';
let memoryCsrf = '';

function readCsrfCookie() {
  if (typeof document !== 'undefined') {
    const match = document.cookie.match(/(?:^|;\s*)ecell_csrf=([^;]+)/);
    if (match) return decodeURIComponent(match[1]);
  }
  if (memoryCsrf) return memoryCsrf;
  try {
    return typeof sessionStorage !== 'undefined' ? (sessionStorage.getItem(CSRF_STORAGE_KEY) || '') : '';
  } catch {
    return '';
  }
}

export function setMemoryCsrf(token) {
  memoryCsrf = token || '';
  try {
    if (typeof sessionStorage !== 'undefined') {
      if (token) sessionStorage.setItem(CSRF_STORAGE_KEY, token);
      else sessionStorage.removeItem(CSRF_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors in restricted privacy contexts
  }
}

let refreshPromise = null;

async function refreshSessionToken() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const csrf = readCsrfCookie();
      const res = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: csrf ? { 'X-CSRF-Token': csrf } : {},
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.csrfToken) setMemoryCsrf(json.csrfToken);
      return res.ok;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

export async function adminFetch(path, options = {}, { retryOn401 = true } = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = { ...(options.headers || {}) };
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }
  if (!SAFE_METHODS.has(method)) {
    const csrf = readCsrfCookie();
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    method,
    credentials: 'include',
    headers,
  });

  if (
    res.status === 401 &&
    retryOn401 &&
    !path.startsWith('/api/auth/login') &&
    !path.startsWith('/api/auth/refresh')
  ) {
    const ok = await refreshSessionToken();
    if (ok) {
      return adminFetch(path, options, { retryOn401: false });
    }
  }

  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.details = data?.details;
    throw err;
  }

  if (data.csrfToken) setMemoryCsrf(data.csrfToken);
  return data;
}

export function uploadAdminMedia(file, folder = 'general', onProgress) {
  return new Promise((resolve, reject) => {
    const runUpload = (retried = false) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${API_BASE}/api/admin/media/upload`, true);
      xhr.withCredentials = true;
      xhr.timeout = 120000;

      const csrf = readCsrfCookie();
      if (csrf) xhr.setRequestHeader('X-CSRF-Token', csrf);

      if (xhr.upload && typeof onProgress === 'function') {
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            onProgress(Math.round((e.loaded / e.total) * 100));
          }
        };
      }

      xhr.onload = async () => {
        let json = null;
        try {
          json = JSON.parse(xhr.responseText);
        } catch {
          json = null;
        }
        if (xhr.status === 401 && !retried) {
          const ok = await refreshSessionToken();
          if (ok) return runUpload(true);
        }
        if (xhr.status >= 200 && xhr.status < 300 && json?.ok) {
          return resolve(json.media);
        }
        return reject(new Error(json?.error || `Upload failed (${xhr.status})`));
      };

      xhr.onerror = () => reject(new Error('Network error while uploading media.'));
      xhr.ontimeout = () => reject(new Error('Upload timed out. Please check your connection and try again.'));
      xhr.onabort = () => reject(new Error('Upload cancelled.'));

      const form = new FormData();
      form.append('file', file);
      form.append('folder', folder);
      xhr.send(form);
    };

    runUpload(false);
  });
}

export const authApi = {
  login: (body) => adminFetch('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }, { retryOn401: false }),
  logout: async () => {
    try {
      return await adminFetch('/api/auth/logout', { method: 'POST' }, { retryOn401: false });
    } finally {
      setMemoryCsrf('');
    }
  },
  me: () => adminFetch('/api/auth/me', { method: 'GET' }),
  changePassword: (body) => adminFetch('/api/auth/password', { method: 'PATCH', body: JSON.stringify(body) }),
};

export const overviewApi = {
  get: () => adminFetch('/api/admin/overview'),
};

export const mediaApi = {
  upload: uploadAdminMedia,
  remove: (publicId, resourceType = 'image') =>
    adminFetch('/api/admin/media', {
      method: 'DELETE',
      body: JSON.stringify({ publicId, resourceType }),
    }),
};

export const eventsApi = {
  list: () => adminFetch('/api/admin/events'),
  create: (body) => adminFetch('/api/admin/events', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => adminFetch(`/api/admin/events/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: (id) => adminFetch(`/api/admin/events/${id}`, { method: 'DELETE' }),
};

export const initiativesApi = {
  list: () => adminFetch('/api/admin/initiatives'),
  create: (body) => adminFetch('/api/admin/initiatives', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => adminFetch(`/api/admin/initiatives/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: (id) => adminFetch(`/api/admin/initiatives/${id}`, { method: 'DELETE' }),
};

export const teamApi = {
  listDepartments: () => adminFetch('/api/admin/departments'),
  createDepartment: (body) => adminFetch('/api/admin/departments', { method: 'POST', body: JSON.stringify(body) }),
  updateDepartment: (id, body) => adminFetch(`/api/admin/departments/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  removeDepartment: (id) => adminFetch(`/api/admin/departments/${id}`, { method: 'DELETE' }),
  listMembers: () => adminFetch('/api/admin/team'),
  createMember: (body) => adminFetch('/api/admin/team', { method: 'POST', body: JSON.stringify(body) }),
  updateMember: (id, body) => adminFetch(`/api/admin/team/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  removeMember: (id) => adminFetch(`/api/admin/team/${id}`, { method: 'DELETE' }),
};

export const startupsApi = {
  list: () => adminFetch('/api/admin/startups'),
  create: (body) => adminFetch('/api/admin/startups', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => adminFetch(`/api/admin/startups/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: (id) => adminFetch(`/api/admin/startups/${id}`, { method: 'DELETE' }),
};

export const sponsorsApi = {
  listGroups: () => adminFetch('/api/admin/sponsors/groups'),
  createGroup: (body) => adminFetch('/api/admin/sponsors/groups', { method: 'POST', body: JSON.stringify(body) }),
  updateGroup: (id, body) => adminFetch(`/api/admin/sponsors/groups/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  removeGroup: (id) => adminFetch(`/api/admin/sponsors/groups/${id}`, { method: 'DELETE' }),
  listItems: () => adminFetch('/api/admin/sponsors'),
  createItem: (body) => adminFetch('/api/admin/sponsors', { method: 'POST', body: JSON.stringify(body) }),
  updateItem: (id, body) => adminFetch(`/api/admin/sponsors/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  removeItem: (id) => adminFetch(`/api/admin/sponsors/${id}`, { method: 'DELETE' }),
};

export const galleryApi = {
  list: () => adminFetch('/api/admin/gallery'),
  create: (body) => adminFetch('/api/admin/gallery', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => adminFetch(`/api/admin/gallery/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: (id) => adminFetch(`/api/admin/gallery/${id}`, { method: 'DELETE' }),
};

export const recruitmentApi = {
  list: () => adminFetch('/api/admin/recruitment/roles'),
  create: (body) => adminFetch('/api/admin/recruitment/roles', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => adminFetch(`/api/admin/recruitment/roles/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: (id) => adminFetch(`/api/admin/recruitment/roles/${id}`, { method: 'DELETE' }),
};

export const settingsApi = {
  get: () => adminFetch('/api/admin/settings'),
  update: (body) => adminFetch('/api/admin/settings', { method: 'PATCH', body: JSON.stringify(body) }),
};

export const enquiriesApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.status) qs.set('status', params.status);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const query = qs.toString();
    return adminFetch(`/api/admin/enquiries${query ? `?${query}` : ''}`);
  },
  update: (id, body) => adminFetch(`/api/admin/enquiries/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: (id) => adminFetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' }),
};
