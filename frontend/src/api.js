const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
export const store = {
  get token() { return localStorage.getItem('jn_token'); },
  set(t, u) { localStorage.setItem('jn_token', t); localStorage.setItem('jn_user', JSON.stringify(u)); },
  clear() { localStorage.removeItem('jn_token'); localStorage.removeItem('jn_user'); },
  get user() { try { return JSON.parse(localStorage.getItem('jn_user')); } catch { return null; } },
};

async function request(method, path, body) {
  const isForm = body instanceof FormData;
  let res;
  try {
    res = await fetch(API + '/api' + path, {
      method,
      headers: { ...(store.token ? { Authorization: `Bearer ${store.token}` } : {}), ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
  } catch { throw new Error('Cannot reach the server. If it was idle, give it 30 seconds to wake up and try again.'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && store.token) { store.clear(); window.dispatchEvent(new Event('jn-logout')); }
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

export const api = {
  get: (p) => request('GET', p), post: (p, b) => request('POST', p, b), put: (p, b) => request('PUT', p, b),
  patch: (p, b) => request('PATCH', p, b), del: (p) => request('DELETE', p),
};

// Opens a protected PDF (needs the auth header, so we fetch it as a blob first)
export async function openPdf(path) {
  const w = window.open('', '_blank');
  try {
    const res = await fetch(API + '/api' + path, { headers: { Authorization: `Bearer ${store.token}` } });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'Could not open resume');
    const url = URL.createObjectURL(await res.blob());
    if (w) w.location = url; else window.location = url;
  } catch (e) { if (w) w.close(); throw e; }
}
