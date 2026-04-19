import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { useToast } from '../hooks/useToast.jsx';

const FLOORS = Array.from({ length: 10 }, (_, i) => i);

export default function AuthPage({ defaultTab = 'login', defaultRole = 'student' }) {
  const [tab, setTab]       = useState(defaultTab);   // 'login' | 'register'
  const [role, setRole]     = useState(defaultRole);  // 'student' | 'admin'
  const [form, setForm]     = useState({ name:'', email:'', password:'', confirm:'', room_number:'', block:'A', floor:'0', admin_code:'' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); setErrors(p => ({ ...p, [k]: '' })); };

  const validate = () => {
    const e = {};
    if (tab === 'register' && !form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    if (form.password.length < 6) e.password = 'Minimum 6 characters';
    if (tab === 'register') {
      if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
      if (role === 'student') {
        if (!form.room_number.trim()) e.room_number = 'Room number is required';
      }
      if (role === 'admin' && !form.admin_code.trim()) e.admin_code = 'Admin code is required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      let res;
      if (tab === 'login') {
        res = await api.login({ email: form.email, password: form.password });
      } else {
        res = await api.register({
          name: form.name, email: form.email, password: form.password,
          role, room_number: form.room_number, block: form.block,
          floor: form.floor, admin_code: form.admin_code
        });
      }
      login(res.token, res.user);
      toast(`Welcome${res.user.name ? ', ' + res.user.name.split(' ')[0] : ''}! 🎉`, 'success');
      navigate(res.user.role === 'admin' ? '/admin' : '/submit');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const isStudent = role === 'student';

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem', position:'relative' }}>
      {/* Glow blobs */}
      <div style={{ position:'fixed', top:'10%', left:'15%', width:400, height:400, borderRadius:'50%', background:'rgba(124,58,237,0.08)', filter:'blur(80px)', pointerEvents:'none' }} />
      <div style={{ position:'fixed', bottom:'10%', right:'15%', width:300, height:300, borderRadius:'50%', background:'rgba(79,70,229,0.08)', filter:'blur(80px)', pointerEvents:'none' }} />

      <div style={{ width:'100%', maxWidth:460, animation:'fadeInUp 0.4s ease' }}>
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:'2rem' }}>
          <Link to="/" style={{ display:'inline-flex', flexDirection:'column', alignItems:'center', gap:'0.5rem' }}>
            <span style={{ fontSize:'3rem' }}>🏨</span>
            <span style={{ fontFamily:'var(--font-heading)', fontWeight:700, fontSize:'1.1rem', background:'var(--grad)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
              Gallium Eating Aluminium
            </span>
          </Link>
          <p style={{ color:'var(--text-muted)', fontSize:'0.88rem', marginTop:'0.4rem' }}>Hostel Complaint Management System</p>
        </div>

        <div className="card" style={{ padding:'2rem' }}>
          {/* Login / Register tab */}
          <div className="tabs" style={{ width:'100%', marginBottom:'1.5rem' }}>
            <button className={`tab${tab==='login'?' active':''}`} style={{ flex:1 }} onClick={() => setTab('login')}>🔑 Login</button>
            <button className={`tab${tab==='register'?' active':''}`} style={{ flex:1 }} onClick={() => setTab('register')}>📝 Register</button>
          </div>

          {/* Role selector */}
          <div style={{ display:'flex', gap:'0.75rem', marginBottom:'1.5rem' }}>
            {[
              { r:'student', icon:'🎓', label:'Student' },
              { r:'admin',   icon:'🛡️', label:'Admin'   },
            ].map(({ r, icon, label }) => (
              <button key={r} type="button" onClick={() => setRole(r)}
                style={{
                  flex:1, padding:'0.75rem', borderRadius:'var(--radius-md)', cursor:'pointer',
                  border: `1px solid ${role===r ? 'var(--accent)' : 'var(--border)'}`,
                  background: role===r ? 'rgba(124,58,237,0.12)' : 'var(--bg-card)',
                  color: role===r ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontWeight: 600, fontSize:'0.9rem', transition:'all 0.2s',
                  boxShadow: role===r ? '0 0 0 2px rgba(124,58,237,0.25)' : 'none',
                  display:'flex', alignItems:'center', justifyContent:'center', gap:'0.4rem'
                }}>
                <span>{icon}</span><span>{label}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
            {/* Name — register only */}
            {tab === 'register' && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" placeholder="e.g. Rahul Sharma" value={form.name} onChange={e => set('name', e.target.value)} />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={e => set('email', e.target.value)} />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="••••••••" value={form.password} onChange={e => set('password', e.target.value)} />
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            {tab === 'register' && (
              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input className="form-input" type="password" placeholder="••••••••" value={form.confirm} onChange={e => set('confirm', e.target.value)} />
                {errors.confirm && <span className="form-error">{errors.confirm}</span>}
              </div>
            )}

            {/* Student fields — register only */}
            {tab === 'register' && isStudent && (
              <>
                <div className="form-group">
                  <label className="form-label">Room Number</label>
                  <input className="form-input" placeholder="e.g. A-305" value={form.room_number} onChange={e => set('room_number', e.target.value)} />
                  {errors.room_number && <span className="form-error">{errors.room_number}</span>}
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Block</label>
                    <div style={{ display:'flex', gap:'0.5rem' }}>
                      {['A','B'].map(b => (
                        <button key={b} type="button" onClick={() => set('block', b)}
                          style={{ flex:1, padding:'0.6rem', borderRadius:'var(--radius-md)', border:'1px solid', cursor:'pointer',
                            borderColor: form.block===b ? 'var(--accent)' : 'var(--border)',
                            background: form.block===b ? 'rgba(124,58,237,0.12)' : 'var(--bg-card)',
                            color: form.block===b ? 'var(--text-primary)' : 'var(--text-secondary)',
                            fontWeight:600, transition:'all 0.2s' }}>
                          Block {b}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Floor</label>
                    <select className="form-select" value={form.floor} onChange={e => set('floor', e.target.value)}>
                      {FLOORS.map(f => <option key={f} value={f}>Floor {f}{f===0?' (Ground)':''}</option>)}
                    </select>
                  </div>
                </div>
              </>
            )}

            {/* Admin code — register only */}
            {tab === 'register' && !isStudent && (
              <div className="form-group">
                <label className="form-label">Admin Registration Code</label>
                <input className="form-input" type="password" placeholder="Enter the admin code..." value={form.admin_code} onChange={e => set('admin_code', e.target.value)} />
                <span style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginTop:'0.2rem' }}>Contact your hostel warden for the admin code.</span>
                {errors.admin_code && <span className="form-error">{errors.admin_code}</span>}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width:'100%', justifyContent:'center', marginTop:'0.5rem' }}>
              {loading ? '⏳ Please wait...' : tab === 'login' ? '🔑 Login' : '🚀 Create Account'}
            </button>
          </form>

          <p style={{ textAlign:'center', marginTop:'1.25rem', fontSize:'0.85rem', color:'var(--text-muted)' }}>
            {tab === 'login'
              ? <>Don't have an account? <button onClick={() => setTab('register')} style={{ background:'none', border:'none', color:'var(--accent)', fontWeight:600, cursor:'pointer' }}>Register</button></>
              : <>Already have an account? <button onClick={() => setTab('login')} style={{ background:'none', border:'none', color:'var(--accent)', fontWeight:600, cursor:'pointer' }}>Login</button></>
            }
          </p>
        </div>
      </div>
    </div>
  );
}
