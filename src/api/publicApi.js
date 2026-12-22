const API_BASE = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/+$/, '');

let inflightSiteDataPromise = null;

async function requestJson(path, options = {}) {
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? 10000;
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
    });

    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      const err = new Error(data?.error || `Request failed (${res.status})`);
      err.status = res.status;
      err.details = data?.details;
      throw err;
    }

    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please check your connection and try again.');
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchPublicSiteData({ force = false } = {}) {
  if (!force && inflightSiteDataPromise) {
    return inflightSiteDataPromise;
  }

  // Allow enough time for free-tier backend cold starts before falling back
  const request = requestJson('/api/public/site-data', {
    method: 'GET',
    timeoutMs: 25000,
  }).then((res) => res.data);

  inflightSiteDataPromise = request.finally(() => {
    if (inflightSiteDataPromise === request) {
      inflightSiteDataPromise = null;
    }
  });

  return inflightSiteDataPromise;
}

export async function submitPublicEnquiry(payload) {
  return requestJson('/api/public/enquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
