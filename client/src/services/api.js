const BASE = '/api';

const getToken = () => localStorage.getItem('gea_token');

const handle = async (res) => {
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Request failed');
  return json;
};

const authHeaders = () => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {})
});

// ── Auth ────────────────────────────────────────────────────────────────────
export const api = {
  register: (data) =>
    fetch(`${BASE}/auth/register`, { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }).then(handle),

  login: (data) =>
    fetch(`${BASE}/auth/login`, { method: 'POST', headers: authHeaders(), body: JSON.stringify(data) }).then(handle),

  getMe: () =>
    fetch(`${BASE}/auth/me`, { headers: authHeaders() }).then(handle),

  // ── Complaints ─────────────────────────────────────────────────────────────
  getComplaints: (params = {}) => {
    const q = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined))
    ).toString();
    return fetch(`${BASE}/complaints${q ? '?' + q : ''}`, { headers: authHeaders() }).then(handle);
  },

  getComplaintsAdmin: (params = {}) => {
    const q = new URLSearchParams(
      Object.fromEntries(Object.entries({ ...params, isAdmin: 'true' }).filter(([, v]) => v !== '' && v !== undefined))
    ).toString();
    return fetch(`${BASE}/complaints${q ? '?' + q : ''}`, { headers: authHeaders() }).then(handle);
  },

  getComplaint: (id) =>
    fetch(`${BASE}/complaints/${id}`, { headers: authHeaders() }).then(handle),

  getComplaintAdmin: (id) =>
    fetch(`${BASE}/complaints/${id}?isAdmin=true`, { headers: authHeaders() }).then(handle),

  findByStudent: (query) =>
    fetch(`${BASE}/complaints/student/${encodeURIComponent(query)}`, { headers: authHeaders() }).then(handle),

  submitComplaint: (formData) => {
    const token = getToken();
    return fetch(`${BASE}/complaints`, {
      method: 'POST',
      body: formData,
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    }).then(handle);
  },

  deleteComplaint: (id) =>
    fetch(`${BASE}/complaints/${id}`, { method: 'DELETE', headers: authHeaders() }).then(handle),

  // ── Admin ──────────────────────────────────────────────────────────────────
  getStats: () =>
    fetch(`${BASE}/admin/stats`, { headers: authHeaders() }).then(handle),

  updateStatus: (id, status, admin_note = '') =>
    fetch(`${BASE}/admin/complaints/${id}/status`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status, admin_note }),
    }).then(handle),

  // ── Profile / My Complaints ────────────────────────────────────────────────
  getMyComplaints: () =>
    fetch(`${BASE}/auth/my-complaints`, { headers: authHeaders() }).then(handle),

  // ── Feedback ───────────────────────────────────────────────────────────────
  submitFeedback: (id, { rating, comment }) =>
    fetch(`${BASE}/complaints/${id}/feedback`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ rating, comment }),
    }).then(handle),
};
