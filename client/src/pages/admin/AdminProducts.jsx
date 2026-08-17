import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, Image } from 'lucide-react';
import { productAPI } from '../../services/api';

const EMPTY = { name: '', description: '', price: '', category: 'Doi', image: '', stock: '', unit: 'piece', rating: '4.5' };

// Quick-pick sweet images
const PRESET_IMAGES = [
  { label: 'Mishti Doi', url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&auto=format&fit=crop&q=80' },
  { label: 'Yogurt Bowl', url: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&auto=format&fit=crop&q=80' },
  { label: 'Indian Sweet', url: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600&auto=format&fit=crop&q=80' },
  { label: 'Sandesh', url: 'https://images.unsplash.com/photo-1464305795204-6f5bbfc7fb81?w=600&auto=format&fit=crop&q=80' },
  { label: 'Rosogolla', url: 'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?w=600&auto=format&fit=crop&q=80' },
  { label: 'Dessert', url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop&q=80' },
  { label: 'Sweet Balls', url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&auto=format&fit=crop&q=80' },
  { label: 'Bengali Sweet', url: 'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?w=600&auto=format&fit=crop&q=80' },
  { label: 'Plain Yogurt', url: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&auto=format&fit=crop&q=80' },
  { label: 'Kheer', url: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=600&auto=format&fit=crop&q=80' },
];

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [showPresets, setShowPresets] = useState(false);

  const load = () => {
    setLoading(true);
    productAPI.getAll({})
      .then(res => setProducts(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); setForm(EMPTY); setMsg(''); setShowPresets(false); setModal(true); };
  const openEdit = (p) => {
    setEditing(p._id);
    setForm({ name: p.name, description: p.description, price: String(p.price), category: p.category, image: p.image, stock: String(p.stock), unit: p.unit || 'piece', rating: String(p.rating || 4.5) });
    setMsg(''); setShowPresets(false); setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setMsg('');
    try {
      if (editing) await productAPI.update(editing, form);
      else await productAPI.create(form);
      setModal(false); load();
    } catch (err) { setMsg(err.message || 'Failed to save product'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try { await productAPI.delete(id); load(); }
    catch (err) { alert(err.message); }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="admin-page-title">Product Management</h1>
          <p className="admin-page-sub">Add, edit or delete products from your store</p>
        </div>
        <button onClick={openAdd} className="btn btn-primary"><Plus size={18} /> Add Product</button>
      </div>

      {loading ? <div className="spinner"></div> : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Rating</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No products found. Click "Add Product" to get started.</td></tr>
              ) : products.map(p => (
                <tr key={p._id}>
                  <td>
                    <img
                      src={p.image}
                      alt={p.name}
                      style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '10px', border: '1px solid var(--border)' }}
                      onError={e => { e.target.src = 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=100'; }}
                    />
                  </td>
                  <td style={{ fontWeight: 600, maxWidth: '180px' }}>{p.name}</td>
                  <td><span className="badge badge-info">{p.category}</span></td>
                  <td className="text-golden" style={{ fontWeight: 700 }}>৳{p.price}</td>
                  <td>
                    <span className={`badge ${p.stock === 0 ? 'badge-danger' : p.stock <= 5 ? 'badge-warning' : 'badge-success'}`}>
                      {p.stock === 0 ? 'Out' : p.stock}
                    </span>
                  </td>
                  <td style={{ color: '#FBBF24' }}>⭐ {p.rating}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => openEdit(p)} className="btn btn-outline btn-sm" title="Edit">
                        <Edit size={14} /> Edit
                      </button>
                      <button onClick={() => handleDelete(p._id, p.name)} className="btn btn-danger btn-sm" title="Delete">
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" style={{ maxWidth: '580px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editing ? '✏️ Edit Product' : '➕ Add New Product'}</h3>
              <button onClick={() => setModal(false)} className="modal-close">×</button>
            </div>
            <div className="modal-body">
              {msg && <div className="alert alert-error">{msg}</div>}
              <form onSubmit={handleSave}>
                {/* Image Section */}
                <div className="form-group">
                  <label className="form-label">Product Image</label>

                  {/* Image Preview */}
                  {form.image && (
                    <div style={{ marginBottom: '10px', borderRadius: '10px', overflow: 'hidden', height: '160px', background: 'rgba(0,0,0,0.2)' }}>
                      <img
                        src={form.image}
                        alt="Preview"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={e => { e.target.style.display = 'none'; }}
                      />
                    </div>
                  )}

                  {/* URL Input */}
                  <input
                    type="text"
                    className="form-input"
                    value={form.image}
                    onChange={e => setForm({ ...form, image: e.target.value })}
                    placeholder="Paste image URL here (https://...)"
                    required
                  />

                  {/* Quick Select Toggle */}
                  <button
                    type="button"
                    onClick={() => setShowPresets(!showPresets)}
                    className="btn btn-ghost btn-sm"
                    style={{ marginTop: '8px', color: 'var(--color-primary)', fontSize: '0.82rem' }}
                  >
                    <Image size={14} /> {showPresets ? 'Hide' : 'Quick Select Image'}
                  </button>

                  {/* Preset Images Grid */}
                  {showPresets && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px', marginTop: '10px', padding: '10px', background: 'rgba(0,0,0,0.2)', borderRadius: '10px' }}>
                      {PRESET_IMAGES.map((img, i) => (
                        <div
                          key={i}
                          onClick={() => { setForm({ ...form, image: img.url }); setShowPresets(false); }}
                          style={{ cursor: 'pointer', borderRadius: '8px', overflow: 'hidden', border: form.image === img.url ? '2px solid var(--color-primary)' : '2px solid transparent', transition: '0.2s' }}
                          title={img.label}
                        >
                          <img src={img.url} alt={img.label} style={{ width: '100%', height: '50px', objectFit: 'cover', display: 'block' }} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Name */}
                <div className="form-group">
                  <label className="form-label">Product Name *</label>
                  <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Bogura Mishti Doi (500g)" required />
                </div>

                {/* Description */}
                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <textarea className="form-textarea" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe the product..." required />
                </div>

                {/* Price / Stock */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Price (৳) *</label>
                    <input type="number" className="form-input" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="120" min="1" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Stock *</label>
                    <input type="number" className="form-input" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} placeholder="50" min="0" required />
                  </div>
                </div>

                {/* Category / Unit */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                      <option>Doi</option>
                      <option>Sandesh</option>
                      <option>Rosogolla</option>
                      <option>Sweets</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Unit</label>
                    <select className="form-select" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
                      <option value="piece">piece</option>
                      <option value="500g">500g</option>
                      <option value="1kg">1kg</option>
                      <option value="250ml">250ml</option>
                      <option value="6 pieces">6 pieces</option>
                      <option value="12 pieces">12 pieces</option>
                      <option value="kg">kg</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : editing ? 'Update Product' : 'Add Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminProducts;
