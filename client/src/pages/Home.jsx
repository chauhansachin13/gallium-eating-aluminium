import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

const features = [
  { icon: '📝', title: 'Submit Complaints', desc: 'Raise issues for Block A or B, any floor (0–9), with photos.' },
  { icon: '📷', title: 'Photo Evidence', desc: 'Upload up to 5 photos to clearly document the problem.' },
  { icon: '⚡', title: 'Real-time Tracking', desc: 'Track your complaint — Pending, In Progress, or Resolved.' },
  { icon: '🏢', title: 'Block A & B', desc: 'Full support for both hostel blocks across all 10 floors.' },
  { icon: '🔴', title: 'Priority Levels', desc: 'Mark complaints as Low, Medium, High or Critical urgency.' },
  { icon: '⚙️', title: 'Admin Dashboard', desc: 'Powerful dashboard with stats, filters, and status management.' },
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div>
      {/* ── Hero ── */}
      <section style={{
        minHeight: '90vh', display:'flex', alignItems:'center', justifyContent:'center',
        textAlign:'center', flexDirection:'column', gap:'1.5rem', padding:'2rem', position:'relative'
      }}>
        <div style={{ fontSize:'4rem', animation:'fadeInUp 0.4s ease' }}>🏨</div>

        <h1 style={{
          fontFamily:'var(--font-heading)', fontSize:'clamp(2.2rem, 6vw, 4rem)',
          fontWeight:800, lineHeight:1.15, animation:'fadeInUp 0.5s ease',
          background:'linear-gradient(135deg, #f0eeff 30%, #7c3aed)',
          WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text'
        }}>
          Hostel Complaint<br />Management System
        </h1>

        <p style={{ color:'var(--text-secondary)', fontSize:'clamp(1rem,2vw,1.2rem)', maxWidth:520, animation:'fadeInUp 0.6s ease' }}>
          Raise, track, and resolve hostel complaints for <strong style={{ color:'var(--text-primary)' }}>Block A & B</strong> — fast, transparent, and efficient.
        </p>

        {/* ── If logged in — show contextual CTAs ── */}
        {user ? (
          <div style={{ display:'flex', gap:'1rem', flexWrap:'wrap', justifyContent:'center', animation:'fadeInUp 0.7s ease' }}>
            {user.role === 'student' ? (
              <>
                <Link to="/submit" className="btn btn-primary btn-lg">📝 Submit a Complaint</Link>
                <Link to="/my-complaints" className="btn btn-ghost btn-lg">📋 My Complaints</Link>
              </>
            ) : (
              <Link to="/admin" className="btn btn-primary btn-lg">⚙️ Go to Admin Dashboard</Link>
            )}
          </div>
        ) : (
          /* ── Role Selector Cards (not logged in) ── */
          <div style={{ display:'flex', gap:'1.25rem', flexWrap:'wrap', justifyContent:'center', animation:'fadeInUp 0.7s ease', marginTop:'0.5rem' }}>
            {/* Student Card */}
            <div className="card glow" style={{ width:230, cursor:'pointer', textAlign:'center', padding:'2rem 1.5rem', border:'1px solid rgba(124,58,237,0.35)' }}
              onClick={() => navigate('/login?role=student')}>
              <div style={{ fontSize:'3rem', marginBottom:'0.75rem' }}>🎓</div>
              <h3 style={{ fontFamily:'var(--font-heading)', fontWeight:700, fontSize:'1.15rem', marginBottom:'0.4rem' }}>Student</h3>
              <p style={{ fontSize:'0.85rem', color:'var(--text-muted)', marginBottom:'1.25rem', lineHeight:1.5 }}>Submit & track your hostel complaints</p>
              <span className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }}>Login / Register</span>
            </div>

            {/* Admin Card */}
            <div className="card" style={{ width:230, cursor:'pointer', textAlign:'center', padding:'2rem 1.5rem', border:'1px solid rgba(79,70,229,0.3)' }}
              onClick={() => navigate('/login?role=admin')}>
              <div style={{ fontSize:'3rem', marginBottom:'0.75rem' }}>🛡️</div>
              <h3 style={{ fontFamily:'var(--font-heading)', fontWeight:700, fontSize:'1.15rem', marginBottom:'0.4rem' }}>Admin</h3>
              <p style={{ fontSize:'0.85rem', color:'var(--text-muted)', marginBottom:'1.25rem', lineHeight:1.5 }}>Manage and resolve all complaints</p>
              <span className="btn btn-ghost" style={{ width:'100%', justifyContent:'center' }}>Login / Register</span>
            </div>
          </div>
        )}

        {/* Block badges */}
        <div style={{ display:'flex', gap:'1rem', marginTop:'0.75rem', animation:'fadeInUp 0.8s ease' }}>
          {['Block A', 'Block B'].map(b => (
            <div key={b} className="card" style={{ padding:'0.6rem 1.4rem', textAlign:'center' }}>
              <div style={{ fontFamily:'var(--font-heading)', fontSize:'1rem', fontWeight:700, background:'var(--grad)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>{b}</div>
              <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>Floors 0 – 9</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ maxWidth:1200, margin:'0 auto', padding:'2rem 2rem 5rem' }}>
        <h2 style={{ fontFamily:'var(--font-heading)', fontSize:'1.6rem', fontWeight:700, textAlign:'center', marginBottom:'2rem' }}>
          Everything you need
        </h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(260px, 1fr))', gap:'1rem' }}>
          {features.map((f, i) => (
            <div key={i} className="card" style={{ animationDelay:`${i*0.07}s`, display:'flex', flexDirection:'column', gap:'0.5rem' }}>
              <div style={{ fontSize:'2rem' }}>{f.icon}</div>
              <div style={{ fontFamily:'var(--font-heading)', fontWeight:600, fontSize:'1rem' }}>{f.title}</div>
              <div style={{ fontSize:'0.88rem', color:'var(--text-secondary)', lineHeight:1.6 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
