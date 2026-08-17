import React from 'react';
import { NavLink, Link, Outlet } from 'react-router-dom';
import { ShoppingCart, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const MainLayout = () => {
  const { user, logout, isAdmin } = useAuth();
  const { count } = useCart();
  return (
    <div style={{ display:'flex', flexDirection:'column', minHeight:'100vh' }}>
      <nav className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="navbar-brand">
            <div className="navbar-logo">B</div>
            <span className="text-golden">Khazana Mithai</span>
          </Link>
          <div style={{ display:'flex', alignItems:'center', gap:'4px' }}>
            <NavLink to="/" end className={({isActive})=>`nav-link ${isActive?'active':''}`}>Home</NavLink>
            <NavLink to="/products" className={({isActive})=>`nav-link ${isActive?'active':''}`}>Products</NavLink>
            {user && <NavLink to="/orders" className={({isActive})=>`nav-link ${isActive?'active':''}`}>My Orders</NavLink>}
            {user && <NavLink to="/support" className={({isActive})=>`nav-link ${isActive?'active':''}`}>Support</NavLink>}
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
            <Link to="/cart" style={{ position:'relative' }} className="nav-link">
              <ShoppingCart size={22}/>
              {count>0 && <span className="cart-badge">{count}</span>}
            </Link>
            {user ? (
              <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                {isAdmin && <Link to="/admin" className="badge badge-warning">Admin</Link>}
                <Link to="/profile" className="nav-link"><User size={20}/></Link>
                <button onClick={logout} className="btn btn-ghost btn-sm"><LogOut size={18}/></button>
              </div>
            ) : (
              <div style={{ display:'flex', gap:'8px' }}>
                <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
              </div>
            )}
          </div>
        </div>
      </nav>
      <main style={{ flex:1 }}><Outlet /></main>
      <footer style={{ background:'var(--bg-secondary)', padding:'3rem 0', borderTop:'1px solid var(--border)' }}>
        <div className="container" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:'2rem' }}>
          <div>
            <h3 className="text-golden" style={{ fontSize:'1.4rem', fontWeight:'bold', marginBottom:'1rem' }}>Khazana Mithai</h3>
            <p style={{ color:'var(--text-muted)', lineHeight:1.7 }}>Delivering the authentic taste of Bogura's traditional sweets since generations.</p>
          </div>
          <div>
            <h4 style={{ marginBottom:'1rem', color:'var(--text-secondary)' }}>Quick Links</h4>
            <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
              <Link to="/" style={{ color:'var(--text-muted)', textDecoration:'none' }}>Home</Link>
              <Link to="/products" style={{ color:'var(--text-muted)', textDecoration:'none' }}>All Products</Link>
              <Link to="/cart" style={{ color:'var(--text-muted)', textDecoration:'none' }}>Cart</Link>
            </div>
          </div>
          <div>
            <h4 style={{ marginBottom:'1rem', color:'var(--text-secondary)' }}>Contact</h4>
            <p style={{ color:'var(--text-muted)', marginBottom:'0.5rem' }}>Satmaatha, Bogura, Bangladesh</p>
            <p style={{ color:'var(--text-muted)', marginBottom:'0.5rem' }}>Phone: +880 1234 567890</p>
            <p style={{ color:'var(--text-muted)' }}>Email: info@khazanamithai.com</p>
          </div>
        </div>
        <div className="container" style={{ marginTop:'2rem', paddingTop:'1rem', borderTop:'1px solid var(--border)', textAlign:'center', color:'var(--text-muted)' }}>
          <p>© {new Date().getFullYear()} Khazana Mithai. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};
export default MainLayout;
