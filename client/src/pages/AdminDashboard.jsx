import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api.js';
import ComplaintCard from '../components/ComplaintCard.jsx';
import ComplaintDetailModal from '../components/ComplaintDetailModal.jsx';
import { useToast } from '../hooks/useToast.jsx';
import {
  AnimatedCounter,
  SkeletonStatGrid,
  SkeletonCardList,
  DonutChart,
} from '../components/Animations.jsx';

const STATUSES   = ['', 'Pending', 'In Progress', 'Resolved', 'Rejected'];
const PRIORITIES = ['', 'Low', 'Medium', 'High', 'Critical'];
const BLOCKS     = ['', 'A', 'B'];
const FLOORS     = ['', ...Array.from({ length: 10 }, (_, i) => String(i))];

export default function AdminDashboard() {
  const [stats, setStats]           = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [filters, setFilters]       = useState({ block:'', floor:'', status:'', priority:'', search:'' });
  const [loading, setLoading]       = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [selected, setSelected]     = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [activeTab, setActiveTab]   = useState('overview');
  const toast = useToast();

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try { const r = await api.getStats(); setStats(r.data); }
    catch (e) { toast(e.message, 'error'); }
    finally { setStatsLoading(false); }
  }, []);

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.getComplaintsAdmin(Object.fromEntries(Object.entries(filters).filter(([,v]) => v)));
      setComplaints(r.data);
    } catch (e) { toast(e.message, 'error'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { loadComplaints(); }, [loadComplaints]);

  const setFilter = (k, v) => setFilters(p => ({ ...p, [k]: v }));

  const openDetail = async (c) => {
    try { const r = await api.getComplaintAdmin(c.id); setDetailData(r.data); }
    catch { setDetailData(c); }
    setSelected(c);
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Delete this complaint permanently?')) return;
    try {
      await api.deleteComplaint(id);
      toast('Complaint deleted', 'success');
      loadComplaints(); loadStats();
    } catch (e) { toast(e.message, 'error'); }
  };

  const statCards = stats ? [
    { icon:'📊', label:'Total',       value: stats.total,      color:'#7c3aed' },
    { icon:'🕐', label:'Pending',     value: stats.pending,    color:'#f59e0b' },
    { icon:'⚡', label:'In Progress', value: stats.inProgress, color:'#3b82f6' },
    { icon:'✅', label:'Resolved',    value: stats.resolved,   color:'#10b981' },
    { icon:'❌', label:'Rejected',    value: stats.rejected,   color:'#ef4444' },
    { icon:'🔴', label:'Critical',    value: stats.critical,   color:'#ef4444' },
    { icon:'🅰️', label:'Block A',     value: stats.blockA,     color:'#7c3aed' },
    { icon:'🅱️', label:'Block B',     value: stats.blockB,     color:'#4f46e5' },
  ] : [];

  const donutSegments = stats ? [
    { label: 'Pending',     value: stats.pending,    color: '#f59e0b' },
    { label: 'In Progress', value: stats.inProgress, color: '#3b82f6' },
    { label: 'Resolved',    value: stats.resolved,   color: '#10b981' },
    { label: 'Rejected',    value: stats.rejected,   color: '#ef4444' },
  ] : [];

  return (
    <div className="page page-enter">
      <div className="page-header">
        <h1>⚙️ Admin Dashboard</h1>
        <p>Manage and resolve hostel complaints across Block A & B.</p>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab${activeTab==='overview'?' active':''}`} onClick={() => setActiveTab('overview')}>📊 Overview</button>
        <button className={`tab${activeTab==='complaints'?' active':''}`} onClick={() => setActiveTab('complaints')}>📋 All Complaints</button>
      </div>

      {/* ── Overview Tab ── */}
      {activeTab === 'overview' && (
        <>
          {statsLoading ? <SkeletonStatGrid count={8} /> : (
            <>
              {/* Animated stat cards */}
              <div className="stats-grid">
                {statCards.map((s, i) => (
                  <div key={i} className="stat-card" style={{ animationDelay:`${i*0.06}s` }}>
                    <span className="stat-icon">{s.icon}</span>
                    <AnimatedCounter value={s.value} color={s.color} duration={800 + i * 80} />
                    <span className="stat-label">{s.label}</span>
                  </div>
                ))}
              </div>

              {/* Donut chart */}
              {stats?.total > 0 && (
                <div className="card" style={{ marginBottom:'1rem', display:'flex', flexDirection:'column', gap:'1rem' }}>
                  <div className="section-title">🍩 Status Breakdown</div>
                  <DonutChart segments={donutSegments} total={stats.total} label="Complaints" />
                </div>
              )}

              {/* By Category with animated bars */}
              {stats?.byCategory?.length > 0 && (
                <div className="card" style={{ marginBottom:'1rem' }}>
                  <div className="section-title">🏷️ By Category</div>
                  <div style={{ display:'flex', flexDirection:'column', gap:'0.6rem' }}>
                    {stats.byCategory.map(c => {
                      const pct = stats.total > 0 ? Math.round((c.count / stats.total) * 100) : 0;
                      return (
                        <div key={c.category}>
                          <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.85rem', marginBottom:'0.3rem' }}>
                            <span style={{ color:'var(--text-secondary)' }}>{c.category}</span>
                            <span style={{ color:'var(--text-primary)', fontWeight:600 }}>{c.count}</span>
                          </div>
                          <div style={{ height:6, background:'var(--border)', borderRadius:99, overflow:'hidden' }}>
                            <div className="progress-bar-animated" style={{ height:'100%', width:`${pct}%`, background:'var(--grad)', borderRadius:99 }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* By Floor */}
              {stats?.byFloor?.length > 0 && (
                <div className="card">
                  <div className="section-title">🏬 Complaints by Floor</div>
                  <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
                    {stats.byFloor.map(f => (
                      <div key={f.floor} style={{ background:'var(--bg-secondary)', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', padding:'0.5rem 0.9rem', textAlign:'center', minWidth:60 }}>
                        <div style={{ fontFamily:'var(--font-heading)', fontWeight:700, fontSize:'1.1rem', background:'var(--grad)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>{f.count}</div>
                        <div style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>Floor {f.floor}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent */}
              {stats?.recent?.length > 0 && (
                <div style={{ marginTop:'1.5rem' }}>
                  <div className="section-title">🕐 Recent Complaints</div>
                  <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
                    {stats.recent.map(c => <ComplaintCard key={c.id} complaint={c} onClick={openDetail} />)}
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* ── Complaints Tab ── */}
      {activeTab === 'complaints' && (
        <>
          {/* Filter Bar */}
          <div className="filter-bar">
            <input className="form-input filter-search" placeholder="🔍 Search title, name, room..."
              value={filters.search} onChange={e => setFilter('search', e.target.value)} />
            <select className="form-select" value={filters.block} onChange={e => setFilter('block', e.target.value)}>
              <option value="">All Blocks</option>
              {['A','B'].map(b => <option key={b} value={b}>Block {b}</option>)}
            </select>
            <select className="form-select" value={filters.floor} onChange={e => setFilter('floor', e.target.value)}>
              <option value="">All Floors</option>
              {Array.from({length:10},(_,i)=>i).map(f => <option key={f} value={f}>Floor {f}</option>)}
            </select>
            <select className="form-select" value={filters.status} onChange={e => setFilter('status', e.target.value)}>
              <option value="">All Statuses</option>
              {['Pending','In Progress','Resolved','Rejected'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select className="form-select" value={filters.priority} onChange={e => setFilter('priority', e.target.value)}>
              <option value="">All Priorities</option>
              {['Low','Medium','High','Critical'].map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ block:'', floor:'', status:'', priority:'', search:'' })}>
              ✕ Clear
            </button>
          </div>

          <div style={{ marginBottom:'1rem', color:'var(--text-muted)', fontSize:'0.85rem' }}>
            {loading ? 'Loading...' : `${complaints.length} complaint${complaints.length !== 1 ? 's' : ''} found`}
          </div>

          {loading ? (
            <SkeletonCardList count={5} />
          ) : complaints.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📭</div>
              <h3>No complaints found</h3>
              <p>Try adjusting your filters.</p>
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:'0.85rem' }}>
              {complaints.map(c => (
                <div key={c.id} style={{ position:'relative' }}>
                  <ComplaintCard complaint={c} onClick={openDetail} />
                  <button
                    className="btn btn-danger btn-sm"
                    style={{ position:'absolute', top:'1rem', right:'1rem', zIndex:2 }}
                    onClick={(e) => handleDelete(c.id, e)}
                  >🗑️</button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {selected && detailData && (
        <ComplaintDetailModal
          complaint={detailData}
          onClose={() => { setSelected(null); setDetailData(null); }}
          onStatusUpdated={() => { loadComplaints(); loadStats(); }}
          isAdmin={true}
        />
      )}
    </div>
  );
}
