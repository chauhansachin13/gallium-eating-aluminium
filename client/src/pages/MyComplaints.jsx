import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api.js';
import ComplaintCard from '../components/ComplaintCard.jsx';
import ComplaintDetailModal from '../components/ComplaintDetailModal.jsx';
import { useToast } from '../hooks/useToast.jsx';

export default function MyComplaints() {
  const [query, setQuery]           = useState('');
  const [searched, setSearched]     = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading]       = useState(false);
  const [selected, setSelected]     = useState(null);
  const [detailData, setDetailData] = useState(null);
  const toast = useToast();

  const search = async (e) => {
    e?.preventDefault();
    if (!query.trim()) { toast('Enter your name or room number', 'warning'); return; }
    setLoading(true);
    try {
      const res = await api.findByStudent(query.trim());
      setComplaints(res.data);
      setSearched(true);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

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
    <div className="page">
      <div className="page-header">
        <h1>📋 My Complaints</h1>
        <p>Search by your name or room number to see all your complaints.</p>
      </div>

      {/* Search Bar */}
      <form onSubmit={search} style={{ display:'flex', gap:'0.75rem', marginBottom:'2rem', maxWidth:560 }}>
        <input
          className="form-input"
          placeholder="Enter your name or room number..."
          value={query}
          onChange={e => { setQuery(e.target.value); setSearched(false); }}
          style={{ flex:1 }}
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? '⏳' : '🔍 Search'}
        </button>
      </form>

      {/* Results */}
      {loading && <div className="loading-center"><div className="spinner" /></div>}

      {!loading && searched && (
        <>
          <div style={{ marginBottom:'1rem', color:'var(--text-muted)', fontSize:'0.88rem' }}>
            Found <strong style={{ color:'var(--text-primary)' }}>{complaints.length}</strong> complaint{complaints.length !== 1 ? 's' : ''} for "<em>{query}</em>"
          </div>

          {complaints.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🔍</div>
              <h3>No complaints found</h3>
              <p>No complaints match your search. Try a different name or room number.</p>
            </div>
          ) : (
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
        </>
      )}

      {!searched && !loading && (
        <div className="empty-state">
          <div className="empty-state-icon">🏠</div>
          <h3>Search for your complaints</h3>
          <p>Enter your name or room number above to view your complaint history.</p>
        </div>
      )}

      {selected && detailData && (
        <ComplaintDetailModal
          complaint={detailData}
          onClose={() => { setSelected(null); setDetailData(null); }}
          onStatusUpdated={search}
          isAdmin={false}
        />
      )}
    </div>
  );
}
