import { useState } from 'react';
import { StatusBadge, PriorityBadge } from './StatusBadge.jsx';

export default function ComplaintCard({ complaint, onClick }) {
  const { title, student_name, block, floor, room_number, category, status, priority, description, photos, created_at, is_anonymous } = complaint;
  const date = new Date(created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="complaint-card" onClick={() => onClick && onClick(complaint)}>
      <div className="complaint-card-header">
        <div>
          <div className="complaint-card-title" style={{ display:'flex', alignItems:'center', gap:'0.5rem', flexWrap:'wrap' }}>
            {title}
            {is_anonymous && (
              <span style={{
                fontSize:'0.68rem', fontWeight:700, letterSpacing:'0.05em',
                background:'rgba(124,58,237,0.15)', color:'#a78bfa',
                border:'1px solid rgba(124,58,237,0.35)', borderRadius:99,
                padding:'0.15rem 0.55rem', display:'inline-flex', alignItems:'center', gap:'0.3rem'
              }}>
                🕵️ Anonymous
              </span>
            )}
          </div>
          <div className="complaint-card-info">
            <span>{is_anonymous ? '🕵️ Anonymous' : `👤 ${student_name}`}</span>
            <span>🏢 Block {block}</span>
            <span>🏬 Floor {floor}</span>
            {!is_anonymous && <span>🚪 {room_number}</span>}
            <span>🏷️ {category}</span>
            <span>📅 {date}</span>
          </div>
        </div>
        <div className="complaint-card-meta">
          <PriorityBadge priority={priority} />
          <StatusBadge status={status} />
        </div>
      </div>
      <p className="complaint-card-desc">{description}</p>
      {photos?.length > 0 && (
        <div className="complaint-card-photos">
          {photos.slice(0, 4).map((p, i) => (
            <img key={i} src={p} alt={`photo-${i}`}
              onClick={(e) => { e.stopPropagation(); window.__lightbox?.(p); }}
            />
          ))}
          {photos.length > 4 && (
            <div style={{ width:60, height:60, borderRadius:'var(--radius-sm)', background:'var(--bg-card)', border:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.8rem', color:'var(--text-muted)' }}>
              +{photos.length - 4}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
