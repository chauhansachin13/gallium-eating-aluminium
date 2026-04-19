import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhotoUploader from '../components/PhotoUploader.jsx';
import { api } from '../services/api.js';
import { useToast } from '../hooks/useToast.jsx';

const CATEGORIES = [
  { label: '🛗 Lift Issue',       value: 'Lift' },
  { label: '⚡ Electrical',       value: 'Electrical' },
  { label: '🪠 Plumbing',         value: 'Plumbing' },
  { label: '🧹 Cleaning',         value: 'Cleaning' },
  { label: '🪑 Furniture',        value: 'Furniture' },
  { label: '📶 Internet / WiFi',  value: 'Internet/WiFi' },
  { label: '❄️ AC / Fan',         value: 'AC/Fan' },
  { label: '💧 Water Supply',     value: 'Water Supply' },
  { label: '🐛 Pest Control',     value: 'Pest Control' },
  { label: '🔒 Security',         value: 'Security' },
  { label: '🔧 Other',            value: 'Other' },
];
const LIFT_NUMBERS = [1, 2, 3, 4, 5, 6];
const FLOORS = Array.from({ length: 10 }, (_, i) => i);
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

const init = { student_name:'', room_number:'', block:'A', floor:'0', category:'', lift_number:'', priority:'Medium', title:'', description:'' };

export default function SubmitComplaint() {
  const [form, setForm] = useState(init);
  const [photos, setPhotos] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); setErrors(p => ({ ...p, [k]: '' })); };

  const validate = () => {
    const e = {};
    if (!form.student_name.trim()) e.student_name = 'Name is required';
    if (!form.room_number.trim()) e.room_number = 'Room number is required';
    if (!form.category) e.category = 'Please select a category';
    if (form.category === 'Lift' && !form.lift_number) e.lift_number = 'Please select a lift number (1–6)';
    if (!form.title.trim()) e.title = 'Title is required';
    if (form.title.trim().length < 5) e.title = 'Title must be at least 5 characters';
    if (!form.description.trim()) e.description = 'Description is required';
    if (form.description.trim().length < 20) e.description = 'Description must be at least 20 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      photos.forEach(f => fd.append('photos', f));
      await api.submitComplaint(fd);
      toast('Complaint submitted successfully! 🎉', 'success');
      setForm(init); setPhotos([]);
      setTimeout(() => navigate('/my-complaints'), 1200);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const priorityColors = { Low:'#6b7280', Medium:'#3b82f6', High:'#f59e0b', Critical:'#ef4444' };

  return (
    <div className="page">
      <div className="page-header">
        <h1>📝 Submit a Complaint</h1>
        <p>Fill in the details below. Be as specific as possible to help us resolve it faster.</p>
      </div>

      <div style={{ maxWidth: 740, margin: '0 auto' }}>
        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>

          {/* Student Info */}
          <div className="card">
            <div className="section-title">👤 Student Information</div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-input" placeholder="e.g. Rahul Sharma" value={form.student_name} onChange={e => set('student_name', e.target.value)} />
                {errors.student_name && <span className="form-error">{errors.student_name}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Room Number *</label>
                <input className="form-input" placeholder="e.g. A-305" value={form.room_number} onChange={e => set('room_number', e.target.value)} />
                {errors.room_number && <span className="form-error">{errors.room_number}</span>}
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="card">
            <div className="section-title">📍 Location</div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Block *</label>
                <div style={{ display:'flex', gap:'0.75rem' }}>
                  {['A','B'].map(b => (
                    <button key={b} type="button"
                      onClick={() => set('block', b)}
                      style={{
                        flex:1, padding:'0.7rem', borderRadius:'var(--radius-md)', border:'1px solid',
                        borderColor: form.block === b ? 'var(--accent)' : 'var(--border)',
                        background: form.block === b ? 'rgba(124,58,237,0.15)' : 'var(--bg-card)',
                        color: form.block === b ? 'var(--text-primary)' : 'var(--text-secondary)',
                        fontWeight: 600, fontSize:'1rem', cursor:'pointer', transition:'all 0.2s',
                        boxShadow: form.block === b ? '0 0 0 2px rgba(124,58,237,0.3)' : 'none'
                      }}>
                      🏢 Block {b}
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Floor (0–9) *</label>
                <select className="form-select" value={form.floor} onChange={e => set('floor', e.target.value)}>
                  {FLOORS.map(f => <option key={f} value={f}>Floor {f}{f === 0 ? ' (Ground)' : ''}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Complaint Details */}
          <div className="card">
            <div className="section-title">🔍 Complaint Details</div>
            <div style={{ display:'flex', flexDirection:'column', gap:'1.1rem' }}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select className="form-select" value={form.category} onChange={e => { set('category', e.target.value); if (e.target.value !== 'Lift') set('lift_number', ''); }}>
                    <option value="">Select category...</option>
                    {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                  {errors.category && <span className="form-error">{errors.category}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Priority *</label>
                  <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
                    {PRIORITIES.map(p => (
                      <button key={p} type="button"
                        onClick={() => set('priority', p)}
                        style={{
                          flex:1, minWidth:60, padding:'0.5rem 0.6rem', borderRadius:'var(--radius-md)', border:'1px solid',
                          borderColor: form.priority === p ? priorityColors[p] : 'var(--border)',
                          background: form.priority === p ? `${priorityColors[p]}22` : 'var(--bg-card)',
                          color: form.priority === p ? priorityColors[p] : 'var(--text-muted)',
                          fontWeight:600, fontSize:'0.78rem', cursor:'pointer', transition:'all 0.2s'
                        }}>
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              {/* Lift number — only when Lift category selected */}
              {form.category === 'Lift' && (
                <div className="form-group">
                  <label className="form-label">🛗 Lift Number *</label>
                  <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
                    {LIFT_NUMBERS.map(n => (
                      <button key={n} type="button" onClick={() => set('lift_number', String(n))}
                        style={{
                          padding:'0.55rem 1rem', borderRadius:'var(--radius-md)', border:'1px solid', cursor:'pointer',
                          fontWeight:700, fontSize:'0.88rem', transition:'all 0.2s', minWidth:52,
                          borderColor: form.lift_number === String(n) ? 'var(--accent)' : 'var(--border)',
                          background: form.lift_number === String(n) ? 'rgba(124,58,237,0.18)' : 'var(--bg-card)',
                          color: form.lift_number === String(n) ? 'var(--text-primary)' : 'var(--text-muted)',
                          boxShadow: form.lift_number === String(n) ? '0 0 0 2px rgba(124,58,237,0.3)' : 'none'
                        }}>
                        #{n}
                      </button>
                    ))}
                  </div>
                  {errors.lift_number && <span className="form-error">{errors.lift_number}</span>}
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input className="form-input" placeholder="Brief summary of the issue..." value={form.title} onChange={e => set('title', e.target.value)} />
                {errors.title && <span className="form-error">{errors.title}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea className="form-textarea" placeholder="Describe the problem in detail — when it started, how severe it is, what you've already tried..." value={form.description} onChange={e => set('description', e.target.value)} style={{ minHeight:140 }} />
                {errors.description && <span className="form-error">{errors.description}</span>}
                <span style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginTop:'0.2rem' }}>{form.description.length} / 20 min chars</span>
              </div>
            </div>
          </div>

          {/* Photos */}
          <div className="card">
            <div className="section-title">📷 Photos (Optional)</div>
            <PhotoUploader files={photos} onChange={setPhotos} />
          </div>

          {/* Submit */}
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting} style={{ alignSelf:'flex-end', minWidth:200 }}>
            {submitting ? '⏳ Submitting...' : '🚀 Submit Complaint'}
          </button>
        </form>
      </div>
    </div>
  );
}
