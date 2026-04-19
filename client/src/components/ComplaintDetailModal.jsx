import { useState } from 'react';
import { StatusBadge, PriorityBadge } from './StatusBadge.jsx';
import { api } from '../services/api.js';
import { useToast } from '../hooks/useToast.jsx';

export default function ComplaintDetailModal({ complaint, onClose, onStatusUpdated, isAdmin }) {
  const toast = useToast();
  const [status, setStatus] = useState(complaint.status);
  const [note, setNote] = useState(complaint.admin_note || '');
  const [saving, setSaving] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState(null);

  const handleUpdate = async () => {
    setSaving(true);
    try {
      await api.updateStatus(complaint.id, status, note);
      toast('Status updated successfully', 'success');
      onStatusUpdated?.();
      onClose();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const date = (s) => new Date(s).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <>
      <div className="overlay" onClick={onClose}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>📋 Complaint Details</h2>
            <button className="modal-close" onClick={onClose}>✕</button>
          </div>

          {/* Header info */}
          <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', marginBottom:'1.25rem' }}>
            <PriorityBadge priority={complaint.priority} />
            <StatusBadge status={complaint.status} />
            <span className="badge" style={{ background:'rgba(255,255,255,0.05)', color:'var(--text-muted)' }}>
              🏷️ {complaint.category}
            </span>
          </div>

          <h3 style={{ fontFamily:'var(--font-heading)', fontSize:'1.15rem', marginBottom:'0.5rem' }}>{complaint.title}</h3>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.6rem', marginBottom:'1rem' }}>
            {[
              ['👤 Student',  complaint.student_name],
              ['🚪 Room',     complaint.room_number],
              ['🏢 Block',    `Block ${complaint.block}`],
              ['🏬 Floor',    `Floor ${complaint.floor}`],
              ['📅 Submitted',date(complaint.created_at)],
              ['🔄 Updated',  date(complaint.updated_at)],
            ].map(([label, val]) => (
              <div key={label} style={{ background:'var(--bg-card)', borderRadius:'var(--radius-sm)', padding:'0.6rem 0.8rem', border:'1px solid var(--border)' }}>
                <div style={{ fontSize:'0.72rem', color:'var(--text-muted)', marginBottom:'0.2rem' }}>{label}</div>
                <div style={{ fontSize:'0.88rem', fontWeight:500 }}>{val}</div>
              </div>
            ))}
          </div>

          <div className="section-title">Description</div>
          <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem', lineHeight:1.7, marginBottom:'1.25rem' }}>
            {complaint.description}
          </p>

          {complaint.photos?.length > 0 && (
            <>
              <div className="section-title">Photos ({complaint.photos.length})</div>
              <div className="photo-gallery" style={{ marginBottom:'1.25rem' }}>
                {complaint.photos.map((p, i) => (
                  <img key={i} src={p} alt="" onClick={() => setLightboxSrc(p)} />
                ))}
              </div>
            </>
          )}

          {complaint.history?.length > 0 && (
            <>
              <div className="section-title">Status History</div>
              <div className="timeline" style={{ marginBottom:'1.25rem' }}>
                {complaint.history.map((h, i) => (
                  <div key={i} className="timeline-item">
                    <div className="timeline-dot" />
                    <div className="timeline-date">{date(h.changed_at)}</div>
                    <div className="timeline-text">
                      {h.old_status ? <><StatusBadge status={h.old_status} /> → </> : ''}
                      <StatusBadge status={h.new_status} />
                      {h.note && <div style={{ marginTop:'0.25rem', color:'var(--text-muted)', fontStyle:'italic' }}>"{h.note}"</div>}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {complaint.admin_note && !isAdmin && (
            <div style={{ background:'rgba(124,58,237,0.08)', border:'1px solid rgba(124,58,237,0.25)', borderRadius:'var(--radius-md)', padding:'0.9rem 1rem', marginBottom:'1rem' }}>
              <div style={{ fontSize:'0.75rem', color:'var(--accent)', marginBottom:'0.3rem', fontWeight:600 }}>📌 Admin Note</div>
              <p style={{ fontSize:'0.88rem', color:'var(--text-secondary)' }}>{complaint.admin_note}</p>
            </div>
          )}

          {isAdmin && (
            <div style={{ borderTop:'1px solid var(--border)', paddingTop:'1.25rem', display:'flex', flexDirection:'column', gap:'0.9rem' }}>
              <div className="section-title">Update Status</div>
              <div className="form-group">
                <label className="form-label">New Status</label>
                <select className="form-select" value={status} onChange={e => setStatus(e.target.value)}>
                  {['Pending','In Progress','Resolved','Rejected'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Admin Note (optional)</label>
                <textarea className="form-textarea" style={{ minHeight:80 }} value={note}
                  onChange={e => setNote(e.target.value)} placeholder="Add a note for the student..." />
              </div>
              <div style={{ display:'flex', gap:'0.75rem', justifyContent:'flex-end' }}>
                <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
                <button className="btn btn-primary" onClick={handleUpdate} disabled={saving}>
                  {saving ? '⏳ Saving...' : '✅ Update Status'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {lightboxSrc && (
        <div className="lightbox" onClick={() => setLightboxSrc(null)}>
          <img src={lightboxSrc} alt="full" />
        </div>
      )}
    </>
  );
}
