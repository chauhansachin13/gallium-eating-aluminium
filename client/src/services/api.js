const BASE = '/api';

const handle = async (res) => {
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Request failed');
  return json;
};

// ── Complaints ──────────────────────────────────────────────────────────────
export const api = {
  getComplaints: (params = {}) => {
    const q = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined))
    ).toString();
    return fetch(`${BASE}/complaints${q ? '?' + q : ''}`).then(handle);
  },

  getComplaint: (id) =>
    fetch(`${BASE}/complaints/${id}`).then(handle),

  findByStudent: (query) =>
    fetch(`${BASE}/complaints/student/${encodeURIComponent(query)}`).then(handle),

  submitComplaint: (formData) =>
    fetch(`${BASE}/complaints`, { method: 'POST', body: formData }).then(handle),

  deleteComplaint: (id) =>
    fetch(`${BASE}/complaints/${id}`, { method: 'DELETE' }).then(handle),

  // ── Admin ─────────────────────────────────────────────────────────────────
  getStats: () =>
    fetch(`${BASE}/admin/stats`).then(handle),

  updateStatus: (id, status, admin_note = '') =>
    fetch(`${BASE}/admin/complaints/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, admin_note }),
    }).then(handle),
};
