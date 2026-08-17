import React, { useState, useEffect } from 'react';
import { orderAPI } from '../services/api';
import { Package, ChevronRight } from 'lucide-react';

const statusClass = { Pending:'status-pending', Confirmed:'status-confirmed', Processing:'status-processing', Shipped:'status-shipped', Delivered:'status-delivered', Cancelled:'status-cancelled' };

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    orderAPI.getMyOrders().then(res=>setOrders(res.data||[])).catch(console.error).finally(()=>setLoading(false));
  }, []);

  if (loading) return <div className="spinner" style={{ marginTop:'80px' }}></div>;

  return (
    <div className="container section">
      <h1 className="section-title" style={{ marginBottom:'2rem' }}>My Orders</h1>
      {orders.length===0 ? (
        <div style={{ textAlign:'center', padding:'4rem' }}>
          <Package size={56} style={{ color:'var(--text-muted)', display:'block', margin:'0 auto 1rem' }}/>
          <h3>No orders yet</h3>
          <p style={{ color:'var(--text-muted)', marginBottom:'1.5rem' }}>You haven't placed any orders yet.</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          {orders.map(order=>(
            <div key={order._id} className="card" style={{ overflow:'hidden' }}>
              <div style={{ padding:'1.25rem', display:'flex', justifyContent:'space-between', alignItems:'center', cursor:'pointer' }} onClick={()=>setExpanded(expanded===order._id?null:order._id)}>
                <div>
                  <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'4px' }}>
                    <span style={{ fontWeight:700 }}>Order #{order._id?.slice(-8).toUpperCase()}</span>
                    <span className={`status-pill ${statusClass[order.status]||'status-pending'}`}>● {order.status}</span>
                  </div>
                  <div style={{ fontSize:'0.85rem', color:'var(--text-muted)' }}>
                    {new Date(order.createdAt).toLocaleDateString('en-BD')} • {order.items?.length} items • {order.paymentMethod}
                  </div>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
                  <span className="text-golden" style={{ fontSize:'1.2rem', fontWeight:700 }}>৳{order.totalAmount}</span>
                  <ChevronRight size={20} style={{ color:'var(--text-muted)', transform:expanded===order._id?'rotate(90deg)':'none', transition:'0.3s' }}/>
                </div>
              </div>
              {expanded===order._id && (
                <div style={{ padding:'1rem 1.25rem', borderTop:'1px solid var(--border)', background:'rgba(245,158,11,0.03)' }}>
                  <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
                    {(order.items||[]).map((item,i)=>(
                      <div key={i} style={{ display:'flex', alignItems:'center', gap:'12px' }}>
                        <img src={item.image} alt={item.name} style={{ width:'48px', height:'48px', objectFit:'cover', borderRadius:'8px' }} onError={e=>e.target.src='https://images.unsplash.com/photo-1551024506-0bccd828d307?w=100'}/>
                        <span style={{ flex:1, fontSize:'0.9rem' }}>{item.name}</span>
                        <span style={{ color:'var(--text-muted)', fontSize:'0.85rem' }}>x{item.quantity}</span>
                        <span style={{ fontWeight:600 }}>৳{item.total}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop:'1rem', fontSize:'0.85rem', color:'var(--text-muted)' }}>Delivery: {order.deliveryAddress}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default OrderHistory;
