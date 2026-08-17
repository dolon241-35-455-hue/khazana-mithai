import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try {
      const data = await login(email, password);
      navigate(data.user.role==='admin'?'/admin':'/');
    } catch(err) { setError(err.message||'Login failed'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'80vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem' }}>
      <div className="card" style={{ width:'100%', maxWidth:'420px', padding:'2.5rem' }}>
        <div style={{ textAlign:'center', marginBottom:'2rem' }}>
          <div style={{ width:'60px', height:'60px', background:'linear-gradient(135deg,#F59E0B,#D97706)', borderRadius:'14px', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1rem', fontSize:'1.8rem', fontWeight:900, color:'#1A0900' }}>B</div>
          <h1 style={{ fontSize:'1.6rem', fontWeight:700, marginBottom:'0.25rem' }} className="text-golden">Khazana Mithai</h1>
          <p style={{ color:'var(--text-muted)', fontSize:'0.9rem' }}>Sign in to your account</p>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Email</label><input type="email" className="form-input" value={email} onChange={e=>setEmail(e.target.value)} placeholder="your@email.com" required/></div>
          <div className="form-group"><label className="form-label">Password</label><input type="password" className="form-input" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" required/></div>
          <button type="submit" className="btn btn-primary" style={{ width:'100%', justifyContent:'center', marginBottom:'1rem' }} disabled={loading}>{loading?'Signing in...':'Sign In'}</button>
        </form>
        <p style={{ textAlign:'center', color:'var(--text-muted)', fontSize:'0.9rem', marginBottom:'1.5rem' }}>Don't have an account? <Link to="/register" style={{ color:'var(--color-primary)' }}>Register</Link></p>
        <div style={{ background:'rgba(245,158,11,0.05)', border:'1px solid var(--border)', borderRadius:'10px', padding:'1rem', fontSize:'0.82rem', color:'var(--text-muted)' }}>
          <p style={{ fontWeight:600, marginBottom:'0.5rem', color:'var(--text-secondary)' }}>Demo Credentials:</p>
          <p>👤 Customer: customer@khazanamithai.com / password123</p>
          <p>🔐 Admin: admin@khazanamithai.com / admin123</p>
        </div>
      </div>
    </div>
  );
};
export default Login;
