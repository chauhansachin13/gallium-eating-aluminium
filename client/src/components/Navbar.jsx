import { NavLink, useLocation } from 'react-router-dom';

const links = [
  { to: '/',                 label: 'Home',        icon: '🏠' },
  { to: '/submit',           label: 'New Complaint',icon: '📝' },
  { to: '/my-complaints',    label: 'My Complaints',icon: '📋' },
  { to: '/admin',            label: 'Admin',        icon: '⚙️' },
];

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span>🏨</span>
        <span>Gallium Eating Aluminium</span>
      </div>
      <div className="navbar-links">
        {links.map(l => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <span>{l.icon}</span>
            <span>{l.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
