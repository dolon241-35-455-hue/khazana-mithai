import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { userAPI } from '../../services/api';
import { ArrowLeft, User } from 'lucide-react';

const statusStyle = {
  Pending: 'status-pending', Confirmed: 'status-confirmed', Processing: 'status-processing',
  Shipped: 'status-shipped', Delivered: 'status-delivered', Cancelled: 'status-cancelled'
};

const AdminCustomerDetail = () => {
  const { id } = useParams();
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    userAPI.getById(id)
      .then(res => setInfo(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="admin-page"><div className="spinner"></div></div>;
  if (error) return <div className="admin-page"><div className="alert alert-error">{error}</div></div>;
  if (!info) return <div className="admin-page"><p>Customer not found.</p></div>;

  const { user, orders = [], tickets = [] } = info;
  const totalSpent = orders.filter(o => o.status !== 'Cancelled').reduce((s, o) => s + (o.totalAmount || 0), 0);

  return (
    <div className="admin-page">
      <Link to="/admin/customers" className="btn btn-ghost btn-sm" style={{ marginBottom: '1.5rem', display: 'inline-flex' }}>
        <ArrowLeft size={16} /> Back to Customers
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Customer Info */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg,#F59E0B,#D97706)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={24} color="#1A0900" />
            </div>
            <div>
              <h3 style={{ fontWeight: 700, marginBottom: '2px' }}>{user.name}</h3>
              <span className={`badge ${user.role === 'admin' ? 'badge-danger' : 'badge-info'}`}>{user.role}</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
            <div><span style={{ color: 'var(--text-muted)', marginRight: '8px' }}>Email:</span> {user.email}</div>
            <div><span style={{ color: 'var(--text-muted)', marginRight: '8px' }}>Phone:</span> {user.phone || '—'}</div>
            <div><span style={{ color: 'var(--text-muted)', marginRight: '8px' }}>Address:</span> {user.address || '—'}</div>
            <div><span style={{ color: 'var(--text-muted)', marginRight: '8px' }}>Joined:</span> {new Date(user.createdAt).toLocaleDateString()}</div>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[
            { label: 'Total Orders', value: orders.length, icon: '🛒' },
            { label: 'Total Spent', value: `৳${totalSpent.toLocaleString()}`, icon: '💰' },
            { label: 'Support Tickets', value: tickets.length, icon: '🎫' },
          ].map(s => (
            <div key={s.label} className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '2rem' }}>{s.icon}</span>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.label}</div>
                <div className="text-golden" style={{ fontSize: '1.4rem', fontWeight: 800 }}>{s.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, marginBottom: '1rem' }}>Orders ({orders.length})</h3>
        {orders.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No orders placed yet.</p> : (
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>Order ID</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o._id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '0.82rem' }}>#{o._id?.slice(-8).toUpperCase()}</td>
                    <td>{o.items?.length} items</td>
                    <td className="text-golden" style={{ fontWeight: 700 }}>৳{o.totalAmount}</td>
                    <td style={{ fontSize: '0.82rem' }}>{o.paymentMethod}</td>
                    <td><span className={`status-pill ${statusStyle[o.status] || 'status-pending'}`}>● {o.status}</span></td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Tickets */}
      {tickets.length > 0 && (
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1rem' }}>Support Tickets ({tickets.length})</h3>
          {tickets.map(t => (
            <div key={t._id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{t.subject}</span>
                <span style={{ marginLeft: '8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>{t.category}</span>
              </div>
              <span className={`status-pill status-${(t.status || '').toLowerCase().replace(' ', '-')}`}>● {t.status}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCustomerDetail;
