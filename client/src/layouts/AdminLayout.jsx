import React from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };
  const navItems = [
    { to:'/admin', icon:'📊', label:'Dashboard', end:true },
    { to:'/admin/products', icon:'📦', label:'Products' },
    { to:'/admin/orders', icon:'🛒', label:'Orders' },
    { to:'/admin/customers', icon:'👥', label:'Customers' },
    { to:'/admin/tickets', icon:'🎫', label:'Support Tickets' },
    { to:'/admin/analytics', icon:'📈', label:'Analytics' },
  ];
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <div className="admin-sidebar-brand">Khazana Mithai</div>
          <div className="admin-sidebar-sub">CRM Admin Panel</div>
          {user && <div style={{ marginTop:'8px', fontSize:'0.78rem', color:'var(--text-muted)' }}>👤 {user.name}</div>}
        </div>
        <nav className="admin-nav">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({isActive})=>`admin-nav-item ${isActive?'active':''}`}>
              <span className="admin-nav-icon">{item.icon}</span>{item.label}
            </NavLink>
          ))}
        </nav>
        <div style={{ padding:'16px 12px', borderTop:'1px solid var(--border)' }}>
          <Link to="/" style={{ display:'flex', alignItems:'center', gap:'8px', color:'var(--text-muted)', textDecoration:'none', padding:'10px 14px', borderRadius:'8px', marginBottom:'8px', fontSize:'0.88rem' }}>← Back to Store</Link>
          <button onClick={handleLogout} className="btn btn-danger btn-sm" style={{ width:'100%' }}><LogOut size={16}/> Logout</button>
        </div>
      </aside>
      <main className="admin-main"><Outlet /></main>
    </div>
  );
};
export default AdminLayout;
