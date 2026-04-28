import { useState } from 'react';
import { StatusBadge, PriorityBadge } from './StatusBadge.jsx';
import { api } from '../services/api.js';
import { useToast } from '../hooks/useToast.jsx';
import FeedbackWidget from './FeedbackWidget.jsx';
import { ConfettiBurst } from './Animations.jsx';

// ── Visual Status Stepper ────────────────────────────────────────────────────
const STEPS = ['Pending', 'In Progress', 'Resolved'];
const STEP_COLORS = {
  Pending:      '#f59e0b',
  'In Progress':'#3b82f6',
  Resolved:     '#10b981',
  Rejected:     '#ef4444',
};

function StatusTimeline({ complaint }) {
  const isRejected = complaint.status === 'Rejected';
  const steps = isRejected ? ['Pending', 'In Progress', 'Rejected'] : STEPS;
  const currentIdx = steps.indexOf(complaint.status);

  return (
    <div className="status-stepper" style={{ marginBottom: '1.5rem' }}>
      {steps.map((step, i) => {
        const done    = i < currentIdx;
        const active  = i === currentIdx;
        const color   = STEP_COLORS[step];
        return (
          <div key={step} className="stepper-item">
            {/* connector line before */}
            {i > 0 && (
              <div
                className="stepper-line"
                style={{ background: done || active ? color : 'var(--border)' }}
              />
            )}
            <div
              className={`stepper-circle ${active ? 'stepper-active' : done ? 'stepper-done' : ''}`}
              style={{
                background: done || active ? color : 'var(--bg-card)',
                border: `2px solid ${done || active ? color : 'var(--border)'}`,
                boxShadow: active ? `0 0 12px ${color}80` : 'none',
              }}
            >
              {done ? '✓' : active ? '●' : i + 1}
            </div>
            <div
              className="stepper-label"
              style={{ color: done || active ? color : 'var(--text-muted)', fontWeight: active ? 700 : 400 }}
            >
              {step}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Main Modal ───────────────────────────────────────────────────────────────
export default function ComplaintDetailModal({ complaint, onClose, onStatusUpdated, isAdmin }) {
  const toast = useToast();
  const [status, setStatus]             = useState(complaint.status);
  const [note, setNote]                 = useState(complaint.admin_note || '');
  const [saving, setSaving]             = useState(false);
  const [lightboxSrc, setLightboxSrc]   = useState(null);
  const [localComplaint, setLocalComplaint] = useState(complaint);
  const [showConfetti, setShowConfetti] = useState(false);
  const { is_anonymous } = complaint;
  const showIdentity = isAdmin || !is_anonymous;

  const handleUpdate = async () => {
    setSaving(true);
    try {
      await api.updateStatus(complaint.id, status, note);
      toast('Status updated successfully', 'success');
      if (status === 'Resolved') setShowConfetti(true);
      else { onStatusUpdated?.(); onClose(); }
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const date = (s) => new Date(s).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <>
      <ConfettiBurst active={showConfetti} onDone={() => { setShowConfetti(false); onStatusUpdated?.(); onClose(); }} />
      <div className="overlay" onClick={onClose}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>📋 Complaint Details</h2>
            <button className="modal-close" onClick={onClose}>✕</button>
          </div>

          {/* Badges */}
          <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', marginBottom:'1.25rem' }}>
            <PriorityBadge priority={complaint.priority} />
            <StatusBadge status={complaint.status} />
            <span className="badge" style={{ background:'rgba(255,255,255,0.05)', color:'var(--text-muted)' }}>
              🏷️ {complaint.category}
            </span>
          </div>

          <h3 style={{ fontFamily:'var(--font-heading)', fontSize:'1.15rem', marginBottom:'0.75rem' }}>
            {complaint.title}
          </h3>

          {/* Anonymous banner */}
          {is_anonymous && (
            <div style={{
              display:'flex', alignItems:'center', gap:'0.6rem',
              background:'rgba(124,58,237,0.1)', border:'1px solid rgba(124,58,237,0.3)',
              borderRadius:'var(--radius-md)', padding:'0.65rem 0.9rem', marginBottom:'1rem'
            }}>
              <span style={{ fontSize:'1.1rem' }}>🕵️</span>
              <div>
                <div style={{ fontSize:'0.78rem', fontWeight:700, color:'#a78bfa', letterSpacing:'0.04em' }}>ANONYMOUS SUBMISSION</div>
                <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>
                  {isAdmin ? 'Identity is visible only to admins.' : 'The submitter chose to remain anonymous.'}
                </div>
              </div>
            </div>
          )}

          {/* Meta grid */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.6rem', marginBottom:'1.25rem' }}>
            {[
              ['👤 Student',   showIdentity ? complaint.student_name : '— Hidden —'],
              ['🚪 Room',      showIdentity ? complaint.room_number  : '— Hidden —'],
              ['🏢 Block',    `Block ${complaint.block}`],
              ['🏬 Floor',    `Floor ${complaint.floor}`],
              ['📅 Submitted', date(complaint.created_at)],
              ['🔄 Updated',   date(complaint.updated_at)],
            ].map(([label, val]) => (
              <div key={label} style={{ background:'var(--bg-card)', borderRadius:'var(--radius-sm)', padding:'0.6rem 0.8rem', border:'1px solid var(--border)' }}>
                <div style={{ fontSize:'0.72rem', color:'var(--text-muted)', marginBottom:'0.2rem' }}>{label}</div>
                <div style={{
                  fontSize:'0.88rem', fontWeight:500,
                  color: !showIdentity && (label.includes('Student') || label.includes('Room')) ? 'var(--text-muted)' : undefined,
                  fontStyle: !showIdentity && (label.includes('Student') || label.includes('Room')) ? 'italic' : undefined
                }}>{val}</div>
              </div>
            ))}
          </div>

          {/* Description */}
          <div className="section-title">Description</div>
          <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem', lineHeight:1.7, marginBottom:'1.25rem' }}>
            {complaint.description}
          </p>

          {/* Photos */}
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

          {/* ── Status Timeline (visual stepper) ── */}
          <div className="section-title">Status Timeline</div>
          <StatusTimeline complaint={complaint} />

          {/* History log */}
          {complaint.history?.length > 0 && (
            <div className="timeline-history" style={{ marginBottom:'1.25rem' }}>
              {complaint.history.map((h, i) => (
                <div key={i} className="timeline-history-item">
                  <span className="timeline-history-dot" />
                  <span className="timeline-history-date">{date(h.changed_at)}</span>
                  <span className="timeline-history-text">
                    {h.old_status ? <><StatusBadge status={h.old_status} /> → </> : ''}
                    <StatusBadge status={h.new_status} />
                    {h.note && (
                      <span style={{ marginLeft:'0.4rem', color:'var(--text-muted)', fontStyle:'italic' }}>
                        "{h.note}"
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Admin note (student view) */}
          {complaint.admin_note && !isAdmin && (
            <div style={{ background:'rgba(124,58,237,0.08)', border:'1px solid rgba(124,58,237,0.25)', borderRadius:'var(--radius-md)', padding:'0.9rem 1rem', marginBottom:'1rem' }}>
              <div style={{ fontSize:'0.75rem', color:'var(--accent)', marginBottom:'0.3rem', fontWeight:600 }}>📌 Admin Note</div>
              <p style={{ fontSize:'0.88rem', color:'var(--text-secondary)' }}>{complaint.admin_note}</p>
            </div>
          )}

          {/* ── Feedback Widget ── */}
          {!isAdmin && localComplaint.status === 'Resolved' && (
            <FeedbackWidget
              complaint={localComplaint}
              onFeedbackSubmitted={() => {
                setLocalComplaint(prev => ({ ...prev, feedback_rating: prev.feedback_rating || 1 }));
                onStatusUpdated?.();
              }}
            />
          )}

          {/* Admin status update panel */}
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
