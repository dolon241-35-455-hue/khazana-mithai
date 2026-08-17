import React, { useState, useEffect } from 'react';
import { userAPI, orderAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { User, Save } from 'lucide-react';

const Profile = () => {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ name:'', phone:'', address:'' });
  const [stats, setStats] = useState({ orders:0, spent:0 });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (user) setForm({ name:user.name||'', phone:user.phone||'', address:user.address||'' });
    orderAPI.getMyOrders().then(res=>{
      const orders = res.data||[];
      setStats({ orders:orders.length, spent:orders.filter(o=>o.status!=='Cancelled').reduce((s,o)=>s+(o.totalAmount||0),0) });
    }).catch(console.error);
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault(); setLoading(true); setMsg('');
    try {
      await userAPI.updateProfile(form);
      setMsg('Profile updated successfully!');
    } catch(err) { setMsg(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="container section">
      <h1 className="section-title" style={{ marginBottom:'2rem' }}>My Profile</h1>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'2rem', alignItems:'start' }}>
        <div className="card" style={{ padding:'2rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'1rem', marginBottom:'2rem' }}>
            <div style={{ width:'60px', height:'60px', borderRadius:'50%', background:'linear-gradient(135deg,#F59E0B,#D97706)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <User size={28} color="#1A0900"/>
            </div>
            <div>
              <h3 style={{ fontWeight:700 }}>{user?.name}</h3>
              <p style={{ color:'var(--text-muted)', fontSize:'0.85rem' }}>{user?.email}</p>
              <span className={`badge ${user?.role==='admin'?'badge-danger':'badge-info'}`}>{user?.role}</span>
            </div>
          </div>
          {msg && <div className={`alert ${msg.includes('success')?'alert-success':'alert-error'}`}>{msg}</div>}
          <form onSubmit={handleSave}>
            <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
            <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="01XXXXXXXXX"/></div>
            <div className="form-group"><label className="form-label">Address</label><textarea className="form-textarea" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} placeholder="Your delivery address" rows={3}/></div>
            <button type="submit" className="btn btn-primary" disabled={loading}><Save size={16}/> {loading?'Saving...':'Save Changes'}</button>
          </form>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          {[{ label:'Total Orders', value:stats.orders, icon:'🛒' },{ label:'Total Spent', value:`৳${stats.spent.toFixed(0)}`, icon:'💰' }].map(s=>(
            <div key={s.label} className="card" style={{ padding:'1.5rem', display:'flex', alignItems:'center', gap:'1rem' }}>
              <div style={{ fontSize:'2.5rem' }}>{s.icon}</div>
              <div><div style={{ fontSize:'0.85rem', color:'var(--text-muted)' }}>{s.label}</div><div style={{ fontSize:'1.8rem', fontWeight:800 }} className="text-golden">{s.value}</div></div>
            </div>
          ))}
          <div className="card" style={{ padding:'1.5rem' }}>
            <div style={{ fontSize:'0.85rem', color:'var(--text-muted)' }}>Member Since</div>
            <div style={{ fontWeight:600, marginTop:'4px' }}>{new Date().toLocaleDateString('en-BD', { year:'numeric', month:'long' })}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Profile;
