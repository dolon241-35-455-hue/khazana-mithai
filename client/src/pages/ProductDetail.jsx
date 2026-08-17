import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Star, ArrowLeft, Plus, Minus } from 'lucide-react';
import { productAPI } from '../services/api';
import { useCart } from '../context/CartContext';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    productAPI.getById(id).then(res => {
      setProduct(res.data);
      return productAPI.getAll({ category: res.data.category });
    }).then(res => {
      setRelated((res.data||[]).filter(p=>p._id!==id).slice(0,3));
    }).catch(()=>navigate('/products')).finally(()=>setLoading(false));
  }, [id]);

  const handleAdd = () => {
    addItem(product, qty);
    setAdded(true);
    setTimeout(()=>setAdded(false), 2000);
  };

  if (loading) return <div className="spinner" style={{ marginTop:'100px' }}></div>;
  if (!product) return null;

  const stockStatus = product.stock===0 ? { label:'Out of Stock', cls:'badge-danger' } : product.stock<=5 ? { label:`Only ${product.stock} left`, cls:'badge-warning' } : { label:'In Stock', cls:'badge-success' };

  return (
    <div className="container section">
      <Link to="/products" className="btn btn-ghost btn-sm" style={{ marginBottom:'2rem', display:'inline-flex' }}>
        <ArrowLeft size={16}/> Back to Products
      </Link>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'3rem', alignItems:'start' }}>
        <div>
          <img src={product.image} alt={product.name} style={{ width:'100%', borderRadius:'var(--radius-lg)', objectFit:'cover', maxHeight:'400px' }} onError={e=>e.target.src='https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600'}/>
        </div>
        <div>
          <span className={`badge ${stockStatus.cls}`} style={{ marginBottom:'1rem', display:'inline-block' }}>{stockStatus.label}</span>
          <h1 style={{ fontSize:'1.8rem', fontWeight:700, marginBottom:'0.5rem' }}>{product.name}</h1>
          <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'1rem' }}>
            <span className="badge badge-info">{product.category}</span>
            <span style={{ color:'#FBBF24', display:'flex', alignItems:'center', gap:'4px' }}>
              <Star size={16} fill="currentColor"/> {product.rating} ({product.numReviews} reviews)
            </span>
          </div>
          <div className="text-golden" style={{ fontSize:'2.5rem', fontWeight:800, marginBottom:'1rem' }}>৳{product.price}</div>
          <p style={{ color:'var(--text-secondary)', lineHeight:1.8, marginBottom:'1.5rem' }}>{product.description}</p>
          <p style={{ color:'var(--text-muted)', fontSize:'0.9rem', marginBottom:'1.5rem' }}>Unit: {product.unit}</p>
          {product.stock>0 && (
            <div style={{ display:'flex', alignItems:'center', gap:'1rem', marginBottom:'1.5rem' }}>
              <span style={{ color:'var(--text-secondary)', fontWeight:500 }}>Quantity:</span>
              <div style={{ display:'flex', alignItems:'center', border:'1px solid var(--border)', borderRadius:'var(--radius)', overflow:'hidden' }}>
                <button onClick={()=>setQty(q=>Math.max(1,q-1))} className="btn btn-ghost btn-sm" style={{ borderRadius:0 }}><Minus size={16}/></button>
                <span style={{ padding:'8px 16px', minWidth:'40px', textAlign:'center' }}>{qty}</span>
                <button onClick={()=>setQty(q=>Math.min(product.stock,q+1))} className="btn btn-ghost btn-sm" style={{ borderRadius:0 }}><Plus size={16}/></button>
              </div>
            </div>
          )}
          <div style={{ display:'flex', gap:'1rem', flexWrap:'wrap' }}>
            <button onClick={handleAdd} className="btn btn-primary btn-lg" disabled={product.stock===0}>
              <ShoppingCart size={20}/> {added?'Added!':'Add to Cart'}
            </button>
            <Link to="/cart" className="btn btn-outline btn-lg">View Cart</Link>
          </div>
        </div>
      </div>
      {related.length>0 && (
        <div style={{ marginTop:'4rem' }}>
          <h2 style={{ fontSize:'1.4rem', fontWeight:700, marginBottom:'1.5rem' }}>Related Products</h2>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:'1.5rem' }}>
            {related.map(p=>(
              <Link key={p._id} to={`/products/${p._id}`} className="card" style={{ textDecoration:'none', overflow:'hidden' }}>
                <img src={p.image} alt={p.name} style={{ width:'100%', height:'150px', objectFit:'cover' }}/>
                <div style={{ padding:'12px' }}>
                  <h4 style={{ fontSize:'0.9rem', marginBottom:'4px' }}>{p.name}</h4>
                  <span className="text-golden" style={{ fontWeight:700 }}>৳{p.price}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
export default ProductDetail;
