import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, ArrowRight } from 'lucide-react';
import { productAPI } from '../services/api';
import { useCart } from '../context/CartContext';

const Home = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    productAPI.getAll().then(res => setFeatured((res.data||[]).slice(0,6))).catch(console.error).finally(()=>setLoading(false));
  }, []);

  const categories = [
    { name:'Doi', label:'Mishti Doi', icon:'🍮', desc:'Famous Yogurt' },
    { name:'Sandesh', label:'Sandesh', icon:'🍬', desc:'Classic Sandesh' },
    { name:'Rosogolla', label:'Rosogolla', icon:'🍡', desc:'Soft & Juicy' },
    { name:'Sweets', label:'Sweets', icon:'🧁', desc:'Traditional Sweets' },
  ];

  return (
    <div>
      <section className="hero">
        <div className="container" style={{ zIndex:1, position:'relative', textAlign:'center' }}>
          <div style={{ fontSize:'0.9rem', color:'var(--color-primary)', fontWeight:600, letterSpacing:'0.2em', textTransform:'uppercase', marginBottom:'1rem' }}>EST. 1985 • BOGURA, BANGLADESH</div>
          <h1 className="hero-title text-golden">Khazana Mithai</h1>
          <p className="hero-tagline">A Legacy of Sweetness | Authentic Traditional Sweets</p>
          <div style={{ display:'flex', gap:'1rem', justifyContent:'center', flexWrap:'wrap' }}>
            <Link to="/products" className="btn btn-primary btn-lg">Shop Now <ArrowRight size={18}/></Link>
            <a href="#about" className="btn btn-outline btn-lg">Our Story</a>
          </div>
          <div className="divider" style={{ marginTop:'3rem' }}></div>
        </div>
      </section>

      <section className="section container">
        <div style={{ textAlign:'center', marginBottom:'2.5rem' }}>
          <h2 className="section-title">Browse by Category</h2>
          <div className="divider"></div>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:'1.5rem' }}>
          {categories.map(cat=>(
            <Link key={cat.name} to={`/products?category=${cat.name}`} className="card" style={{ textAlign:'center', padding:'2rem 1rem', textDecoration:'none' }}>
              <div style={{ fontSize:'3rem', marginBottom:'0.75rem' }}>{cat.icon}</div>
              <h3 className="text-golden" style={{ fontSize:'1.1rem', marginBottom:'0.25rem' }}>{cat.label}</h3>
              <p style={{ color:'var(--text-muted)', fontSize:'0.85rem' }}>{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section container">
        <div style={{ textAlign:'center', marginBottom:'2.5rem' }}>
          <h2 className="section-title">Our Best Products</h2>
          <div className="divider"></div>
        </div>
        {loading ? <div className="spinner"></div> : (
          <div className="product-grid">
            {featured.map(product=>(
              <div key={product._id} className="product-card">
                <div className="product-card-img-wrapper" style={{ position:'relative' }}>
                  <Link to={`/products/${product._id}`}>
                    <img src={product.image} alt={product.name} className="product-card-img" onError={e=>e.target.src='https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400'}/>
                  </Link>
                  {product.stock===0 && <span className="badge badge-danger" style={{ position:'absolute', top:'10px', right:'10px' }}>Out of Stock</span>}
                  {product.stock>0 && product.stock<=5 && <span className="badge badge-warning" style={{ position:'absolute', top:'10px', right:'10px' }}>Low Stock</span>}
                </div>
                <div className="product-card-body">
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'6px' }}>
                    <span className="badge badge-info">{product.category}</span>
                    <span style={{ color:'#FBBF24', fontSize:'0.8rem', display:'flex', alignItems:'center', gap:'3px' }}>
                      <Star size={12} fill="currentColor"/> {product.rating}
                    </span>
                  </div>
                  <Link to={`/products/${product._id}`} style={{ textDecoration:'none' }}>
                    <h3 style={{ fontSize:'0.95rem', fontWeight:600, marginBottom:'4px', color:'var(--text-primary)' }}>{product.name}</h3>
                  </Link>
                  <p style={{ fontSize:'0.8rem', color:'var(--text-muted)', marginBottom:'12px' }}>{product.unit}</p>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <span className="text-golden" style={{ fontSize:'1.2rem', fontWeight:700 }}>৳{product.price}</span>
                    <button onClick={()=>addItem(product)} className="btn btn-primary btn-sm" disabled={product.stock===0}>
                      <ShoppingCart size={14}/> {product.stock===0?'Sold Out':'Add'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <div style={{ textAlign:'center', marginTop:'2rem' }}>
          <Link to="/products" className="btn btn-outline btn-lg">View All Products <ArrowRight size={18}/></Link>
        </div>
      </section>

      <section id="about" className="section container">
        <div className="card" style={{ padding:'3rem 2rem', textAlign:'center' }}>
          <h2 className="section-title text-golden">Our Heritage</h2>
          <div className="divider"></div>
          <p style={{ color:'var(--text-secondary)', maxWidth:'700px', margin:'0 auto', lineHeight:1.8, fontSize:'1.05rem' }}>
            Khazana Mithai has been delivering the authentic taste of Bogura's famous Mishti Doi and traditional sweets across Bangladesh for decades.
            Every sweet is crafted with pure ingredients, perfected recipes, and a whole lot of love.
          </p>
        </div>
      </section>

      <section className="container" style={{ paddingBottom:'70px' }}>
        <div style={{ background:'linear-gradient(135deg,#D97706,#F59E0B)', padding:'2.5rem', borderRadius:'var(--radius-lg)', textAlign:'center', color:'#1A0900' }}>
          <h2 style={{ fontSize:'2rem', fontWeight:800, marginBottom:'0.5rem' }}>🎉 Special Offer!</h2>
          <p style={{ fontSize:'1.1rem', marginBottom:'1.5rem' }}>Free delivery on all orders above ৳500. Order now!</p>
          <Link to="/products" className="btn" style={{ background:'#1A0900', color:'#F59E0B', fontWeight:700 }}>Shop Now <ArrowRight size={16}/></Link>
        </div>
      </section>
    </div>
  );
};
export default Home;
