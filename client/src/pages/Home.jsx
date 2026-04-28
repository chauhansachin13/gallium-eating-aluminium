import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { useEffect, useState } from 'react';
import { FloatingParticles } from '../components/Animations.jsx';

// ── Lift Animation Component ──────────────────────────────────────────────────
function LiftAnimation() {
  const [floor, setFloor] = useState(0);
  const [direction, setDirection] = useState('up');
  const [doorOpen, setDoorOpen] = useState(false);
  const TOTAL_FLOORS = 10; // 0–9

  useEffect(() => {
    let current = 0;
    let dir = 'up';

    const move = () => {
      setDoorOpen(true);
      setTimeout(() => {
        setDoorOpen(false);
        setTimeout(() => {
          if (dir === 'up') {
            current = current < 9 ? current + 1 : 9;
            if (current === 9) dir = 'down';
          } else {
            current = current > 0 ? current - 1 : 0;
            if (current === 0) dir = 'up';
          }
          setFloor(current);
          setDirection(dir);
        }, 400);
      }, 600);
    };

    const id = setInterval(move, 1400);
    return () => clearInterval(id);
  }, []);

  const cabinBottomPct = (floor / 9) * 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
      {/* Floor indicator */}
      <div style={{
        background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.3)',
        borderRadius: 'var(--radius-md)', padding: '0.4rem 1.2rem',
        fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 700,
        color: 'var(--accent)', letterSpacing: '0.08em', marginBottom: '0.25rem'
      }}>
        {direction === 'up' ? '▲' : '▼'} FLOOR {floor}
      </div>

      {/* Shaft + cabin */}
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'stretch' }}>
        {/* Floor labels */}
        <div style={{ display: 'flex', flexDirection: 'column-reverse', justifyContent: 'space-between', height: 340, paddingBlock: '10px' }}>
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} style={{
              fontSize: '0.7rem', fontWeight: 700, width: 22, textAlign: 'right',
              color: floor === i ? 'var(--accent)' : 'var(--text-muted)',
              transition: 'color 0.3s',
              textShadow: floor === i ? '0 0 8px rgba(124,58,237,0.8)' : 'none'
            }}>
              {i}
            </div>
          ))}
        </div>

        {/* Shaft */}
        <div style={{
          width: 64, height: 340, position: 'relative',
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 8, overflow: 'hidden'
        }}>
          {/* Floor lines */}
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} style={{
              position: 'absolute', left: 0, right: 0,
              bottom: `${(i / 9) * 100}%`,
              height: 1,
              background: floor === i ? 'rgba(124,58,237,0.5)' : 'rgba(255,255,255,0.04)',
              transition: 'background 0.3s'
            }} />
          ))}

          {/* Guide rails */}
          <div style={{ position: 'absolute', left: 8, top: 0, bottom: 0, width: 2, background: 'rgba(255,255,255,0.06)', borderRadius: 2 }} />
          <div style={{ position: 'absolute', right: 8, top: 0, bottom: 0, width: 2, background: 'rgba(255,255,255,0.06)', borderRadius: 2 }} />

          {/* Glow behind cabin */}
          <div style={{
            position: 'absolute', left: '50%', transform: 'translateX(-50%)',
            bottom: `calc(${cabinBottomPct}% + 4px)`,
            width: 40, height: 40,
            background: 'rgba(124,58,237,0.25)',
            borderRadius: '50%',
            filter: 'blur(10px)',
            transition: 'bottom 1.1s cubic-bezier(0.4,0,0.2,1)',
            pointerEvents: 'none'
          }} />

          {/* Elevator cabin */}
          <div style={{
            position: 'absolute', left: 6, right: 6,
            height: 32,
            bottom: `calc(${cabinBottomPct}% - 16px)`,
            transition: 'bottom 1.1s cubic-bezier(0.4,0,0.2,1)',
            background: 'linear-gradient(135deg, rgba(124,58,237,0.85), rgba(79,70,229,0.85))',
            borderRadius: 5,
            border: '1px solid rgba(124,58,237,0.6)',
            boxShadow: '0 0 16px rgba(124,58,237,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2,
            overflow: 'hidden'
          }}>
            {/* Doors */}
            <div style={{
              position: 'absolute', left: 0, top: 0, bottom: 0,
              width: doorOpen ? '45%' : '50%',
              background: 'rgba(15,15,30,0.6)',
              transition: 'width 0.35s ease',
              borderRight: '1px solid rgba(124,58,237,0.4)'
            }} />
            <div style={{
              position: 'absolute', right: 0, top: 0, bottom: 0,
              width: doorOpen ? '45%' : '50%',
              background: 'rgba(15,15,30,0.6)',
              transition: 'width 0.35s ease',
              borderLeft: '1px solid rgba(124,58,237,0.4)'
            }} />
            {/* Floor number on cabin */}
            <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#fff', position: 'relative', zIndex: 1, letterSpacing: '0.05em' }}>{floor}</span>
          </div>
        </div>

        {/* Active floor lights */}
        <div style={{ display: 'flex', flexDirection: 'column-reverse', justifyContent: 'space-between', height: 340, paddingBlock: '10px' }}>
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} style={{
              width: 8, height: 8, borderRadius: '50%',
              background: floor === i ? '#7c3aed' : 'rgba(255,255,255,0.07)',
              boxShadow: floor === i ? '0 0 8px rgba(124,58,237,0.9)' : 'none',
              transition: 'all 0.3s'
            }} />
          ))}
        </div>
      </div>

      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem', letterSpacing: '0.05em' }}>
        LIFT SYSTEM · FLOORS 0–9
      </div>
    </div>
  );
}

// ── Home Page ─────────────────────────────────────────────────────────────────
export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Set background image directly on body (overrides body { background: ... })
  useEffect(() => {
    const prev = document.body.style.background;
    document.body.style.background =
      `linear-gradient(135deg, rgba(5,5,18,0.80) 0%, rgba(10,5,28,0.70) 40%, rgba(5,5,18,0.86) 100%),
       url(/login-bg.jpg) center/cover no-repeat fixed`;
    return () => { document.body.style.background = prev; };
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem',
      position: 'relative',
    }}>
      <FloatingParticles count={20} />


      <div style={{ width: '100%', maxWidth: 1000, display: 'flex', alignItems: 'center', gap: '5rem', flexWrap: 'wrap', justifyContent: 'center' }}>

        {/* ── Left: App Identity + Login Cards ── */}
        <div style={{ flex: 1, minWidth: 300, maxWidth: 460, animation: 'fadeInUp 0.5s ease' }}>
          {/* App name */}
          <div style={{ marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '2.8rem' }}>🏨</span>
              <div>
                <div style={{
                  fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 'clamp(1.3rem,3vw,1.8rem)',
                  background: 'linear-gradient(135deg, #f0eeff, #7c3aed)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                  lineHeight: 1.2
                }}>
                  Gallium Eating<br />Aluminium
                </div>
              </div>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6, maxWidth: 360 }}>
              Hostel Complaint Management System for <strong style={{ color: 'var(--text-secondary)' }}>Block A & B</strong> — raise, track, and resolve issues across all 10 floors.
            </p>
          </div>

          {/* Role Cards */}
          {!user ? (
            <>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, marginBottom: '0.9rem' }}>
                Continue as
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>

                {/* Student */}
                <div onClick={() => navigate('/login?role=student')}
                  className="card"
                  style={{
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1.2rem', padding: '1.25rem 1.5rem',
                    border: '1px solid rgba(124,58,237,0.35)', transition: 'all 0.25s'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.7)'; e.currentTarget.style.background = 'rgba(124,58,237,0.1)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.35)'; e.currentTarget.style.background = 'var(--bg-card)'; e.currentTarget.style.transform = 'none'; }}>
                  <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: 'rgba(124,58,237,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', flexShrink: 0 }}>🎓</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1rem', marginBottom: '0.2rem' }}>Student</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Submit & track your complaints</div>
                  </div>
                  <div style={{ color: 'var(--accent)', fontSize: '1.1rem' }}>→</div>
                </div>

                {/* Admin */}
                <div onClick={() => navigate('/login?role=admin')}
                  className="card"
                  style={{
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1.2rem', padding: '1.25rem 1.5rem',
                    border: '1px solid rgba(79,70,229,0.3)', transition: 'all 0.25s'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(79,70,229,0.6)'; e.currentTarget.style.background = 'rgba(79,70,229,0.08)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(79,70,229,0.3)'; e.currentTarget.style.background = 'var(--bg-card)'; e.currentTarget.style.transform = 'none'; }}>
                  <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: 'rgba(79,70,229,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', flexShrink: 0 }}>🛡️</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1rem', marginBottom: '0.2rem' }}>Admin / Warden</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Manage and resolve all complaints</div>
                  </div>
                  <div style={{ color: '#818cf8', fontSize: '1.1rem' }}>→</div>
                </div>

              </div>

              <p style={{ marginTop: '1.25rem', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                New here? Clicking a role above will let you register too.
              </p>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Welcome back, <strong style={{ color: 'var(--text-primary)' }}>{user.name?.split(' ')[0]}</strong>! 👋
              </div>
              <button className="btn btn-primary btn-lg" onClick={() => navigate(user.role === 'admin' ? '/admin' : '/submit')}>
                {user.role === 'admin' ? '⚙️ Go to Dashboard' : '📝 Submit Complaint'}
              </button>
            </div>
          )}

          {/* Block & Lift info strip */}
          <div style={{ display: 'flex', gap: '0.6rem', marginTop: '2rem', flexWrap: 'wrap' }}>
            {[
              { icon: '🏢', label: 'Block A', sub: 'Floors 0–9' },
              { icon: '🏢', label: 'Block B', sub: 'Floors 0–9' },
              { icon: '🛗', label: '6 Lifts', sub: 'No. 1–6' },
            ].map(item => (
              <div key={item.label} style={{
                flex: 1, minWidth: 90, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)', padding: '0.6rem 0.75rem', textAlign: 'center'
              }}>
                <div style={{ fontSize: '1.1rem' }}>{item.icon}</div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginTop: '0.2rem' }}>{item.label}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{item.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right: Lift Animation ── */}
        <div style={{ animation: 'fadeInUp 0.6s ease', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <LiftAnimation />
          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center', maxWidth: 160, lineHeight: 1.5 }}>
            Live lift simulation<br />Report issues with lifts 1–6
          </p>
        </div>

      </div>
    </div>
  );
}
