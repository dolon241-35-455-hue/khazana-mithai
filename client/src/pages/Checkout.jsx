import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { orderAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Checkout = () => {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName:user?.name||'', phone:'', address:'', city:'', district:'Bogura' });
  const [payment, setPayment] = useState('Cash on Delivery');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  const delivery = total>500?0:50;

  if (items.length===0) return (
    <div className="container section" style={{ textAlign:'center', padding:'6rem 20px' }}>
      <h2>Your cart is empty!</h2>
      <Link to="/products" className="btn btn-primary" style={{ marginTop:'1rem' }}>Shop Now</Link>
    </div>
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName||!form.phone||!form.address||!form.city) { setError('Please fill in all delivery fields.'); return; }
    setLoading(true); setError('');
    try {
      const res = await orderAPI.create({
        items: items.map(i=>({ productId:i.productId, quantity:i.quantity })),
        deliveryAddress: `${form.address}, ${form.city}, ${form.district}`,
        paymentMethod: payment
      });
      setSuccess(res.data);
      clearCart();
    } catch(err) { setError(err.message||'Order failed. Please try again.'); }
    finally { setLoading(false); }
  };

  if (success) return (
    <div className="container section" style={{ textAlign:'center', maxWidth:'600px', margin:'0 auto' }}>
      <div style={{ fontSize:'4rem', marginBottom:'1rem' }}>🎉</div>
      <h2 style={{ fontSize:'2rem', fontWeight:700, marginBottom:'0.5rem' }} className="text-golden">Order Placed!</h2>
      <p style={{ color:'var(--text-secondary)', marginBottom:'0.5rem' }}>Order ID: <strong>#{success._id?.slice(-8).toUpperCase()}</strong></p>
      <p style={{ color:'var(--text-secondary)', marginBottom:'2rem' }}>We'll deliver your sweets soon!</p>
      <div style={{ display:'flex', gap:'1rem', justifyContent:'center' }}>
        <Link to="/orders" className="btn btn-primary">Track Order</Link>
        <Link to="/products" className="btn btn-outline">Continue Shopping</Link>
      </div>
    </div>
  );

  return (
    <div className="container section">
      <h1 className="section-title" style={{ marginBottom:'2rem' }}>Checkout</h1>
      <form onSubmit={handleSubmit}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 380px', gap:'2rem', alignItems:'start' }}>
          <div>
            <div className="card" style={{ padding:'1.5rem', marginBottom:'1.5rem' }}>
              <h3 style={{ fontSize:'1.1rem', fontWeight:700, marginBottom:'1.5rem' }}>📦 Delivery Details</h3>
              {error && <div className="alert alert-error">{error}</div>}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" value={form.fullName} onChange={e=>setForm({...form,fullName:e.target.value})} placeholder="Your full name" required/>
                </div>
                <div className="form-group">
                  <label className="form-label">Phone *</label>
                  <input className="form-input" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="01XXXXXXXXX" required/>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Address *</label>
                <textarea className="form-textarea" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} placeholder="Street address, area" rows={2} required/>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                <div className="form-group">
                  <label className="form-label">City *</label>
                  <input className="form-input" value={form.city} onChange={e=>setForm({...form,city:e.target.value})} placeholder="City" required/>
                </div>
                <div className="form-group">
                  <label className="form-label">District</label>
                  <input className="form-input" value={form.district} onChange={e=>setForm({...form,district:e.target.value})} placeholder="District"/>
                </div>
              </div>
            </div>
            <div className="card" style={{ padding:'1.5rem' }}>
              <h3 style={{ fontSize:'1.1rem', fontWeight:700, marginBottom:'1.5rem' }}>💳 Payment Method</h3>
              {['Cash on Delivery','Online Payment (Demo)'].map(m=>(
                <label key={m} style={{ display:'flex', alignItems:'center', gap:'12px', padding:'14px', borderRadius:'10px', border:`1px solid ${payment===m?'var(--color-primary)':'var(--border)'}`, marginBottom:'0.75rem', cursor:'pointer', background:payment===m?'rgba(245,158,11,0.05)':'transparent' }}>
                  <input type="radio" name="payment" value={m} checked={payment===m} onChange={()=>setPayment(m)}/>
                  <span>{m==='Cash on Delivery'?'💵':''} {m}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="card" style={{ padding:'1.5rem', position:'sticky', top:'100px' }}>
            <h3 style={{ fontSize:'1.1rem', fontWeight:700, marginBottom:'1.5rem' }}>🧾 Order Summary</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem', marginBottom:'1rem' }}>
              {items.map(i=>(
                <div key={i.productId} style={{ display:'flex', justifyContent:'space-between', fontSize:'0.9rem' }}>
                  <span style={{ color:'var(--text-secondary)' }}>{i.name} x{i.quantity}</span>
                  <span>৳{(i.price*i.quantity).toFixed(0)}</span>
                </div>
              ))}
            </div>
            <div style={{ borderTop:'1px solid var(--border)', paddingTop:'1rem', display:'flex', flexDirection:'column', gap:'0.5rem', marginBottom:'1.5rem' }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.9rem' }}>
                <span style={{ color:'var(--text-secondary)' }}>Subtotal</span><span>৳{total.toFixed(0)}</span>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.9rem' }}>
                <span style={{ color:'var(--text-secondary)' }}>Delivery</span>
                <span style={{ color:delivery===0?'#4ade80':'inherit' }}>{delivery===0?'FREE':'৳'+delivery}</span>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontWeight:700, fontSize:'1.1rem', paddingTop:'0.5rem', borderTop:'1px solid var(--border)' }}>
                <span>Total</span><span className="text-golden">৳{(total+delivery).toFixed(0)}</span>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }} disabled={loading}>
              {loading?'Placing Order...':'Place Order 🎉'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
export default Checkout;
