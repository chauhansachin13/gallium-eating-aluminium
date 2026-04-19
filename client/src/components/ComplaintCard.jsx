import { useState } from 'react';
import { StatusBadge, PriorityBadge } from './StatusBadge.jsx';

export default function ComplaintCard({ complaint, onClick }) {
  const { title, student_name, block, floor, room_number, category, status, priority, description, photos, created_at } = complaint;
  const date = new Date(created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="complaint-card" onClick={() => onClick && onClick(complaint)}>
      <div className="complaint-card-header">
        <div>
          <div className="complaint-card-title">{title}</div>
          <div className="complaint-card-info">
            <span>👤 {student_name}</span>
            <span>🏢 Block {block}</span>
            <span>🏬 Floor {floor}</span>
            <span>🚪 {room_number}</span>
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
