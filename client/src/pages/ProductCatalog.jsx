import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ShoppingCart, Star, Package } from 'lucide-react';
import { productAPI } from '../services/api';
import { useCart } from '../context/CartContext';

const ProductCatalog = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const { addItem } = useCart();

  const currentCategory = searchParams.get('category') || 'All';
  const searchTerm = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || '';

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (currentCategory !== 'All') params.category = currentCategory;
    if (searchTerm) params.search = searchTerm;
    if (sort) params.sort = sort;
    productAPI.getAll(params)
      .then(res => { setProducts(res.data || []); setCategories(res.categories || []); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [currentCategory, searchTerm, sort]);

  const updateParam = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value && value !== 'All') p.set(key, value); else p.delete(key);
    setSearchParams(p);
  };

  return (
    <div className="container section">
      <div style={{ marginBottom:'2rem' }}>
        <h1 className="section-title">Our Products</h1>
        <div className="divider" style={{ margin:'0.5rem 0 2rem' }}></div>
        <div style={{ display:'flex', gap:'1rem', flexWrap:'wrap', marginBottom:'1.5rem' }}>
          <div style={{ flex:'1 1 300px', position:'relative' }}>
            <Search style={{ position:'absolute', left:'1rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} size={18}/>
            <input type="text" className="form-input" placeholder="Search products..." value={searchTerm} onChange={e=>updateParam('search',e.target.value)} style={{ paddingLeft:'3rem' }}/>
          </div>
          <select className="form-select" style={{ width:'auto' }} value={sort} onChange={e=>updateParam('sort',e.target.value)}>
            <option value="">Newest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
        <div className="category-tabs">
          <button className={`category-tab ${currentCategory==='All'?'active':''}`} onClick={()=>updateParam('category','All')}>All</button>
          {categories.map(cat=>(
            <button key={cat} className={`category-tab ${currentCategory===cat?'active':''}`} onClick={()=>updateParam('category',cat)}>{cat}</button>
          ))}
        </div>
      </div>

      {loading ? <div className="spinner"></div> : products.length===0 ? (
        <div style={{ textAlign:'center', padding:'4rem 2rem' }}>
          <Package size={48} style={{ color:'var(--text-muted)', margin:'0 auto 1rem', display:'block' }}/>
          <h3 style={{ marginBottom:'0.5rem' }}>No products found</h3>
          <p style={{ color:'var(--text-muted)' }}>Try a different category or search term.</p>
        </div>
      ) : (
        <div className="product-grid">
          {products.map(product=>(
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
                  <span style={{ color:'#FBBF24', fontSize:'0.8rem' }}>⭐ {product.rating}</span>
                </div>
                <Link to={`/products/${product._id}`} style={{ textDecoration:'none' }}>
                  <h3 style={{ fontSize:'0.95rem', fontWeight:600, marginBottom:'4px', color:'var(--text-primary)' }}>{product.name}</h3>
                </Link>
                <p style={{ fontSize:'0.8rem', color:'var(--text-muted)', marginBottom:'10px' }}>{product.unit}</p>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <span className="text-golden" style={{ fontSize:'1.1rem', fontWeight:700 }}>৳{product.price}</span>
                  <button onClick={()=>addItem(product)} className="btn btn-primary btn-sm" disabled={product.stock===0}>
                    <ShoppingCart size={14}/> {product.stock===0?'Sold Out':'Add'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default ProductCatalog;
