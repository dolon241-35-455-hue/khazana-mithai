import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Trash2, Plus, Minus } from 'lucide-react';
import { useCart } from '../context/CartContext';

const Cart = () => {
  const { items, removeItem, updateQty, total, clearCart } = useCart();
  const delivery = total > 500 ? 0 : 50;

  if (items.length===0) return (
    <div className="container section" style={{ textAlign:'center', padding:'6rem 20px' }}>
      <ShoppingCart size={64} style={{ color:'var(--text-muted)', margin:'0 auto 1rem', display:'block' }}/>
      <h2 style={{ fontSize:'1.5rem', marginBottom:'0.5rem' }}>Your cart is empty</h2>
      <p style={{ color:'var(--text-muted)', marginBottom:'2rem' }}>Add some delicious sweets to your cart!</p>
      <Link to="/products" className="btn btn-primary btn-lg">Browse Products</Link>
    </div>
  );

  return (
    <div className="container section">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'2rem' }}>
        <h1 className="section-title">My Cart ({items.length} items)</h1>
        <button onClick={clearCart} className="btn btn-ghost btn-sm" style={{ color:'var(--text-muted)' }}>Clear Cart</button>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 380px', gap:'2rem', alignItems:'start' }}>
        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          {items.map(item=>(
            <div key={item.productId} className="card" style={{ padding:'1.25rem', display:'flex', gap:'1rem', alignItems:'center' }}>
              <img src={item.image} alt={item.name} style={{ width:'80px', height:'80px', objectFit:'cover', borderRadius:'10px' }} onError={e=>e.target.src='https://images.unsplash.com/photo-1551024506-0bccd828d307?w=200'}/>
              <div style={{ flex:1 }}>
                <h3 style={{ fontSize:'1rem', fontWeight:600, marginBottom:'4px' }}>{item.name}</h3>
                <span className="text-golden" style={{ fontWeight:700 }}>৳{item.price} each</span>
              </div>
              <div style={{ display:'flex', alignItems:'center', border:'1px solid var(--border)', borderRadius:'8px', overflow:'hidden' }}>
                <button onClick={()=>updateQty(item.productId,item.quantity-1)} className="btn btn-ghost btn-sm" style={{ borderRadius:0 }}><Minus size={14}/></button>
                <span style={{ padding:'6px 14px', minWidth:'36px', textAlign:'center' }}>{item.quantity}</span>
                <button onClick={()=>updateQty(item.productId,item.quantity+1)} className="btn btn-ghost btn-sm" style={{ borderRadius:0, cursor:item.quantity>=item.stock?'not-allowed':'pointer' }} disabled={item.quantity>=item.stock}><Plus size={14}/></button>
              </div>
              <span className="text-golden" style={{ fontWeight:700, minWidth:'70px', textAlign:'right' }}>৳{(item.price*item.quantity).toFixed(0)}</span>
              <button onClick={()=>removeItem(item.productId)} className="btn btn-ghost btn-sm" style={{ color:'#ef4444' }}><Trash2 size={18}/></button>
            </div>
          ))}
        </div>
        <div className="card" style={{ padding:'1.5rem', position:'sticky', top:'100px' }}>
          <h3 style={{ fontSize:'1.2rem', fontWeight:700, marginBottom:'1.5rem' }}>Order Summary</h3>
          <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem', marginBottom:'1.5rem' }}>
            <div style={{ display:'flex', justifyContent:'space-between' }}>
              <span style={{ color:'var(--text-secondary)' }}>Subtotal</span>
              <span>৳{total.toFixed(0)}</span>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between' }}>
              <span style={{ color:'var(--text-secondary)' }}>Delivery</span>
              <span style={{ color: delivery===0?'#4ade80':'inherit' }}>{delivery===0?'FREE':'৳'+delivery}</span>
            </div>
            <div style={{ borderTop:'1px solid var(--border)', paddingTop:'0.75rem', display:'flex', justifyContent:'space-between', fontWeight:700, fontSize:'1.1rem' }}>
              <span>Total</span>
              <span className="text-golden">৳{(total+delivery).toFixed(0)}</span>
            </div>
          </div>
          {delivery>0 && <p style={{ fontSize:'0.8rem', color:'var(--text-muted)', marginBottom:'1rem' }}>Add ৳{(500-total).toFixed(0)} more for free delivery!</p>}
          <Link to="/checkout" className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }}>Proceed to Checkout</Link>
          <Link to="/products" className="btn btn-ghost" style={{ width:'100%', justifyContent:'center', marginTop:'0.5rem' }}>Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
};
export default Cart;
