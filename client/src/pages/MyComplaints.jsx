import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.jsx';
import ComplaintCard from '../components/ComplaintCard.jsx';
import ComplaintDetailModal from '../components/ComplaintDetailModal.jsx';
import { useToast } from '../hooks/useToast.jsx';

export default function MyComplaints() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading]       = useState(false);
  const [selected, setSelected]     = useState(null);
  const [detailData, setDetailData] = useState(null);
  const toast = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getMyComplaints();
      setComplaints(res.data);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-load on mount
  useEffect(() => { load(); }, [load]);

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

  const statusColors = { Pending:'#f59e0b', 'In Progress':'#3b82f6', Resolved:'#10b981', Rejected:'#ef4444' };

  return (
    <div className="page page-enter">
      <div className="page-header">
        <h1>📋 My Complaints</h1>
        <p>All complaints submitted by <strong>{user?.name}</strong> — Room {user?.room_number}, Block {user?.block}</p>
      </div>

      {/* Loading */}
      {loading && <div className="loading-center"><div className="spinner" /></div>}

      {/* Results */}
      {!loading && (
        <>
          {complaints.length > 0 && (
            <>
              {/* Status Summary */}
              <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap', marginBottom:'1.5rem' }}>
                {Object.entries(
                  complaints.reduce((acc, c) => { acc[c.status] = (acc[c.status]||0)+1; return acc; }, {})
                ).map(([s, n]) => (
                  <div key={s} className="card" style={{ padding:'0.6rem 1rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
                    <span style={{ width:8, height:8, borderRadius:'50%', background:statusColors[s], display:'inline-block' }} />
                    <span style={{ fontSize:'0.85rem', color:'var(--text-secondary)' }}>{s}: <strong style={{ color:'var(--text-primary)' }}>{n}</strong></span>
                  </div>
                ))}
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:'0.85rem' }}>
                {complaints.map(c => (
                  <ComplaintCard key={c.id} complaint={c} onClick={openDetail} />
                ))}
              </div>
            </>
          )}

          {complaints.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">📭</div>
              <h3>No complaints yet</h3>
              <p>You haven't submitted any complaints. Use the <strong>New Complaint</strong> button to get started.</p>
            </div>
          )}
        </>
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
