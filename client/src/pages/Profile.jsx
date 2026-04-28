import { useState, useEffect } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { useToast } from '../hooks/useToast.jsx';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge.jsx';
import ComplaintDetailModal from '../components/ComplaintDetailModal.jsx';

const STATUS_ORDER = ['Pending', 'In Progress', 'Resolved'];
const STATUS_COLORS = {
  Pending:      { bg: 'rgba(245,158,11,0.15)',  border: 'rgba(245,158,11,0.4)',  text: '#f59e0b' },
  'In Progress':{ bg: 'rgba(59,130,246,0.15)',  border: 'rgba(59,130,246,0.4)',  text: '#3b82f6' },
  Resolved:     { bg: 'rgba(16,185,129,0.15)',  border: 'rgba(16,185,129,0.4)',  text: '#10b981' },
  Rejected:     { bg: 'rgba(239,68,68,0.15)',   border: 'rgba(239,68,68,0.4)',   text: '#ef4444' },
};

export default function Profile() {
  const { user } = useAuth();
  const toast = useToast();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [selected, setSelected]     = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [filter, setFilter]         = useState('All');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getMyComplaints();
      setComplaints(res.data);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openDetail = async (c) => {
    try {
      const res = await api.getComplaint(c.id);
      setDetailData(res.data);
      setSelected(c);
    } catch {
      setDetailData(c);
      setSelected(c);
    }
  };

  // Stats
  const stats = {
    total:      complaints.length,
    pending:    complaints.filter(c => c.status === 'Pending').length,
    inProgress: complaints.filter(c => c.status === 'In Progress').length,
    resolved:   complaints.filter(c => c.status === 'Resolved').length,
    rejected:   complaints.filter(c => c.status === 'Rejected').length,
  };

  const filtered = filter === 'All' ? complaints : complaints.filter(c => c.status === filter);
  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';

  const date = (s) => new Date(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="page">
      {/* ── Profile Header ── */}
      <div className="profile-header">
        <div className="profile-avatar">{initials}</div>
        <div className="profile-info">
          <h1 className="profile-name">{user?.name}</h1>
          <p className="profile-email">{user?.email}</p>
          <div className="profile-meta">
            {user?.block && <span className="profile-chip">🏢 Block {user.block}</span>}
            {user?.floor !== null && user?.floor !== undefined && (
              <span className="profile-chip">🏬 Floor {user.floor}</span>
            )}
            {user?.room_number && <span className="profile-chip">🚪 Room {user.room_number}</span>}
            <span className="profile-chip">🎓 Student</span>
          </div>
        </div>
      </div>

      {/* ── Stats Cards ── */}
      <div className="profile-stats">
        {[
          { label: 'Total', value: stats.total,      color: '#a78bfa', icon: '📋' },
          { label: 'Pending', value: stats.pending,  color: '#f59e0b', icon: '⏳' },
          { label: 'In Progress', value: stats.inProgress, color: '#3b82f6', icon: '🔄' },
          { label: 'Resolved', value: stats.resolved, color: '#10b981', icon: '✅' },
          { label: 'Rejected', value: stats.rejected, color: '#ef4444', icon: '❌' },
        ].map(s => (
          <div key={s.label} className="profile-stat-card" style={{ '--stat-color': s.color }}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── Filter Tabs ── */}
      <div className="profile-filters">
        {['All', 'Pending', 'In Progress', 'Resolved', 'Rejected'].map(f => (
          <button
            key={f}
            className={`filter-tab ${filter === f ? 'filter-tab-active' : ''}`}
            onClick={() => setFilter(f)}
          >{f}</button>
        ))}
      </div>

      {/* ── Complaint List ── */}
      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <h3>{filter === 'All' ? 'No complaints yet' : `No ${filter} complaints`}</h3>
          <p>{filter === 'All' ? 'Submit your first complaint to see it here.' : 'Try a different filter.'}</p>
        </div>
      ) : (
        <div className="profile-complaint-list">
          {filtered.map(c => (
            <div key={c.id} className="profile-complaint-card" onClick={() => openDetail(c)}>
              <div className="pcc-left">
                <div className="pcc-title">{c.title}</div>
                <div className="pcc-meta">
                  <span>🏷️ {c.category}</span>
                  <span>🏢 Block {c.block}, Floor {c.floor}</span>
                  <span>📅 {date(c.created_at)}</span>
                </div>
              </div>
              <div className="pcc-right">
                <StatusBadge status={c.status} />
                <PriorityBadge priority={c.priority} />
                {c.feedback_rating && (
                  <span className="pcc-rating">
                    {'★'.repeat(c.feedback_rating)}{'☆'.repeat(5 - c.feedback_rating)}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && detailData && (
        <ComplaintDetailModal
          complaint={detailData}
          onClose={() => { setSelected(null); setDetailData(null); }}
          onStatusUpdated={load}
          isAdmin={false}
        />
      )}
    </div>
  );
}
