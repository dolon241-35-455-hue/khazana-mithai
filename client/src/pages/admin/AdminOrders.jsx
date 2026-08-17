import React, { useState, useEffect } from 'react';
import { orderAPI } from '../../services/api';

const STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
const statusStyle = {
  Pending: 'status-pending', Confirmed: 'status-confirmed', Processing: 'status-processing',
  Shipped: 'status-shipped', Delivered: 'status-delivered', Cancelled: 'status-cancelled'
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  const load = () => {
    setLoading(true);
    orderAPI.getAll()
      .then(res => setOrders(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      await orderAPI.updateStatus(id, status);
      // Update locally for instant feedback
      setOrders(prev => prev.map(o => o._id === id ? { ...o, status } : o));
    } catch (err) { alert('Status update failed: ' + err.message); }
  };

  const filtered = filter === 'All' ? orders : orders.filter(o => o.status === filter);

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1 className="admin-page-title">Order Management</h1>
        <p className="admin-page-sub">Manage and update customer orders ({orders.length} total)</p>
      </div>

      {/* Filter Tabs */}
      <div className="category-tabs" style={{ justifyContent: 'flex-start', marginBottom: '1.5rem' }}>
        {['All', ...STATUSES].map(f => (
          <button key={f} className={`category-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f} {f !== 'All' ? `(${orders.filter(o => o.status === f).length})` : `(${orders.length})`}
          </button>
        ))}
      </div>

      {loading ? <div className="spinner"></div> : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
          <p>No {filter !== 'All' ? filter.toLowerCase() : ''} orders found.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(o => (
                <tr key={o._id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '0.85rem' }}>
                    #{o._id?.slice(-8).toUpperCase()}
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{o.customerName}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{o.customerEmail}</div>
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>{o.items?.length || 0} items</td>
                  <td className="text-golden" style={{ fontWeight: 700 }}>৳{o.totalAmount}</td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{o.paymentMethod}</td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {new Date(o.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <select
                      value={o.status}
                      onChange={e => handleStatusUpdate(o._id, e.target.value)}
                      style={{
                        background: 'var(--bg-primary)',
                        border: '1px solid var(--border)',
                        color: 'var(--text-primary)',
                        borderRadius: '8px',
                        padding: '5px 8px',
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        fontFamily: 'inherit'
                      }}
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
