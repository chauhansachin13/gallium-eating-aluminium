import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  const links = user ? [
    ...(isAdmin
      ? [{ to:'/admin', label:'Dashboard', icon:'⚙️' }]
      : [
          { to:'/submit',          label:'New Complaint',  icon:'📝' },
          { to:'/my-complaints',   label:'My Complaints',  icon:'📋' },
          { to:'/profile',         label:'My Profile',     icon:'👤' },
        ]
    ),
  ] : [];

  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand">
        <span>🏨</span>
        <span>Gallium Eating Aluminium</span>
      </NavLink>

      <div className="navbar-links">
        {links.map(l => (
          <NavLink key={l.to} to={l.to} end={l.to === '/'}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <span>{l.icon}</span>
            <span>{l.label}</span>
          </NavLink>
        ))}

        {user ? (
          <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', marginLeft:'0.5rem' }}>
            {/* User pill */}
            <div style={{
              display:'flex', alignItems:'center', gap:'0.5rem',
              background:'var(--bg-card)', border:'1px solid var(--border)',
              borderRadius:'var(--radius-md)', padding:'0.4rem 0.75rem', fontSize:'0.82rem'
            }}>
              <span>{isAdmin ? '🛡️' : '🎓'}</span>
              <span style={{ color:'var(--text-primary)', fontWeight:500, maxWidth:120, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                {user.name?.split(' ')[0] || user.email}
              </span>
              <span style={{ background: isAdmin ? 'rgba(124,58,237,0.2)' : 'rgba(16,185,129,0.15)', color: isAdmin ? '#a78bfa' : '#10b981', fontSize:'0.7rem', padding:'0.15rem 0.5rem', borderRadius:99, fontWeight:600 }}>
                {isAdmin ? 'Admin' : 'Student'}
              </span>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout} title="Logout">
              🚪 Logout
            </button>
          </div>
        ) : (
          <NavLink to="/login" className="btn btn-primary btn-sm" style={{ marginLeft:'0.5rem' }}>
            🔑 Login
          </NavLink>
        )}
      </div>
    </nav>
  );
}
