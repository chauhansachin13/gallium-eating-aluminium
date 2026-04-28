import { useEffect, useRef, useState } from 'react';

// ── Animated Counter ──────────────────────────────────────────────────────────
export function AnimatedCounter({ value, duration = 1000, color }) {
  const [display, setDisplay] = useState(0);
  const [popping, setPopping] = useState(false);
  const prevRef = useRef(0);

  useEffect(() => {
    const start = prevRef.current;
    const end   = value;
    if (start === end) return;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out quart
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(Math.round(start + (end - start) * eased));
      if (progress < 1) requestAnimationFrame(tick);
      else {
        prevRef.current = end;
        setPopping(true);
        setTimeout(() => setPopping(false), 400);
      }
    };
    requestAnimationFrame(tick);
  }, [value, duration]);

  return (
    <span
      className={popping ? 'counter-pop' : ''}
      style={{ color, fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '2rem', lineHeight: 1 }}
    >
      {display}
    </span>
  );
}

// ── Confetti Burst ────────────────────────────────────────────────────────────
const COLORS = ['#7c3aed','#4f46e5','#10b981','#f59e0b','#ef4444','#06b6d4','#ec4899','#fbbf24'];
const SHAPES = ['circle', 'rect', 'triangle'];

export function ConfettiBurst({ active, onDone }) {
  const [pieces, setPieces] = useState([]);

  useEffect(() => {
    if (!active) return;
    const newPieces = Array.from({ length: 80 }, (_, i) => ({
      id: i,
      left:     Math.random() * 100,
      color:    COLORS[Math.floor(Math.random() * COLORS.length)],
      shape:    SHAPES[Math.floor(Math.random() * SHAPES.length)],
      size:     6 + Math.random() * 8,
      fallDur:  2 + Math.random() * 2,
      swayDur:  1 + Math.random() * 1.2,
      delay:    Math.random() * 0.8,
      rotate:   Math.random() * 360,
    }));
    setPieces(newPieces);
    const t = setTimeout(() => { setPieces([]); onDone?.(); }, 4000);
    return () => clearTimeout(t);
  }, [active]);

  if (!pieces.length) return null;

  return (
    <div className="confetti-container">
      {pieces.map(p => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            '--fall-dur':  `${p.fallDur}s`,
            '--sway-dur':  `${p.swayDur}s`,
            '--fall-delay':`${p.delay}s`,
            backgroundColor: p.shape !== 'triangle' ? p.color : 'transparent',
            borderLeft:      p.shape === 'triangle' ? `${p.size/2}px solid transparent` : undefined,
            borderRight:     p.shape === 'triangle' ? `${p.size/2}px solid transparent` : undefined,
            borderBottom:    p.shape === 'triangle' ? `${p.size}px solid ${p.color}` : undefined,
            width:  p.shape === 'triangle' ? 0 : p.size,
            height: p.shape === 'triangle' ? 0 : (p.shape === 'rect' ? p.size * 0.5 : p.size),
            borderRadius: p.shape === 'circle' ? '50%' : (p.shape === 'rect' ? '2px' : 0),
            transform: `rotate(${p.rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
}

// ── Skeleton Loaders ──────────────────────────────────────────────────────────
export function SkeletonStatGrid({ count = 8 }) {
  return (
    <div className="stats-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-stat">
          <div className="skeleton skeleton-circle" />
          <div className="skeleton skeleton-line w-1/2" style={{ height: 28, width: '50%' }} />
          <div className="skeleton skeleton-line w-3/4" style={{ width: '75%' }} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonCardList({ count = 4 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
            <div className="skeleton skeleton-line" style={{ width: '60%', height: 18 }} />
            <div className="skeleton skeleton-rect" style={{ width: 80, height: 24 }} />
          </div>
          <div className="skeleton skeleton-line w-full" style={{ height: 12 }} />
          <div className="skeleton skeleton-line w-3/4" style={{ height: 12, width: '75%' }} />
        </div>
      ))}
    </div>
  );
}

// ── Donut Chart ───────────────────────────────────────────────────────────────
export function DonutChart({ segments, total, label = 'Total', size = 160 }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setTimeout(() => setMounted(true), 100); }, []);

  const radius   = 60;
  const stroke   = 14;
  const cx       = size / 2;
  const cy       = size / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativePct = 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center' }}>
      <div className="donut-chart" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Track */}
          <circle cx={cx} cy={cy} r={radius} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth={stroke} />
          {/* Segments */}
          {segments.filter(s => s.value > 0).map((seg, i) => {
            const pct    = total > 0 ? seg.value / total : 0;
            const offset = circumference * (1 - cumulativePct);
            const dash   = mounted ? circumference * pct : 0;
            cumulativePct += pct;
            return (
              <circle
                key={i}
                className="donut-segment"
                cx={cx} cy={cy} r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={stroke}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={offset}
                style={{ transition: `stroke-dasharray 1.2s cubic-bezier(0.4,0,0.2,1) ${i * 0.15}s` }}
              />
            );
          })}
        </svg>
        {/* Center label */}
        <div className="donut-center">
          <div className="donut-center-value">{total}</div>
          <div className="donut-center-label">{label}</div>
        </div>
      </div>

      {/* Legend */}
      <div className="donut-legend">
        {segments.map((s, i) => (
          <div key={i} className="donut-legend-item">
            <div className="donut-legend-dot" style={{ background: s.color }} />
            <span>{s.label}</span>
            <strong style={{ color: 'var(--text-primary)', marginLeft: 'auto' }}>{s.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Floating Particles ────────────────────────────────────────────────────────
const PARTICLE_COLORS = [
  'rgba(124,58,237,0.35)', 'rgba(79,70,229,0.3)',
  'rgba(6,182,212,0.25)',  'rgba(16,185,129,0.2)',
  'rgba(245,158,11,0.2)',
];

export function FloatingParticles({ count = 18 }) {
  const particles = Array.from({ length: count }, (_, i) => ({
    id: i,
    left:  Math.random() * 100,
    size:  3 + Math.random() * 8,
    dur:   8 + Math.random() * 14,
    delay: Math.random() * 12,
    drift: `${(Math.random() - 0.5) * 120}px`,
    color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
  }));

  return (
    <div className="particles-container">
      {particles.map(p => (
        <div
          key={p.id}
          className="particle"
          style={{
            left:    `${p.left}%`,
            '--size':  `${p.size}px`,
            '--dur':   `${p.dur}s`,
            '--delay': `${p.delay}s`,
            '--drift':  p.drift,
            '--color':  p.color,
          }}
        />
      ))}
    </div>
  );
}
