import React, { useEffect, useState } from 'react';
import { analyticsAPI } from '../../services/api';

const AdminDashboard = () => {
  const [dash, setDash] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    analyticsAPI.getDashboard()
      .then(res => setDash(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="admin-page"><div className="spinner"></div></div>;
  if (error) return <div className="admin-page"><div className="alert alert-error">Error: {error}</div></div>;
  if (!dash) return <div className="admin-page"><p>No data found.</p></div>;

  const kpis = [
    { label: 'Total Revenue', value: `৳${(dash.totalSales || 0).toLocaleString()}`, icon: '💰' },
    { label: 'Total Orders', value: dash.totalOrders || 0, icon: '🛒' },
    { label: 'Customers', value: dash.totalCustomers || 0, icon: '👥' },
    { label: 'Products', value: dash.totalProducts || 0, icon: '📦' },
    { label: 'Low Stock', value: dash.lowStockProducts || 0, icon: '⚠️' },
    { label: 'Open Tickets', value: dash.openTickets || 0, icon: '🎫' },
  ];

  const maxSales = Math.max(...(dash.weeklySales || []).map(d => d.sales), 1);

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1 className="admin-page-title">Dashboard</h1>
        <p className="admin-page-sub">Welcome back! Here's your store overview.</p>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid" style={{ marginBottom: '2rem' }}>
        {kpis.map(k => (
          <div key={k.label} className="kpi-card">
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{k.icon}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>{k.label}</div>
            <div className="text-golden" style={{ fontSize: '1.6rem', fontWeight: 800 }}>{k.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Weekly Sales Chart */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1.5rem', fontSize: '1rem' }}>📈 Weekly Sales</h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '140px' }}>
            {(dash.weeklySales || []).map((d, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>{d.sales > 0 ? '৳' + d.sales : ''}</span>
                <div
                  style={{
                    width: '100%',
                    background: 'linear-gradient(180deg, #F59E0B, #D97706)',
                    borderRadius: '4px 4px 0 0',
                    height: `${Math.max((d.sales / maxSales) * 110, 4)}px`,
                    transition: 'height 0.5s'
                  }}
                ></div>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Order Status */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1rem' }}>📊 Order Status</h3>
          {Object.entries(dash.statusBreakdown || {}).length === 0
            ? <p style={{ color: 'var(--text-muted)' }}>No orders yet.</p>
            : Object.entries(dash.statusBreakdown || {}).map(([status, count]) => (
              <div key={status} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span className={`status-pill status-${status.toLowerCase().replace(' ', '-')}`}>● {status}</span>
                <span style={{ fontWeight: 700, minWidth: '30px', textAlign: 'right' }}>{count}</span>
              </div>
            ))
          }
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Recent Orders */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1rem' }}>🕐 Recent Orders</h3>
          {(dash.recentOrders || []).length === 0
            ? <p style={{ color: 'var(--text-muted)' }}>No orders yet.</p>
            : <div className="table-wrapper">
              <table className="table">
                <thead><tr><th>Order ID</th><th>Customer</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>
                  {(dash.recentOrders || []).map(o => (
                    <tr key={o._id}>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>#{o._id?.slice(-6).toUpperCase()}</td>
                      <td style={{ fontSize: '0.85rem' }}>{o.customerName}</td>
                      <td className="text-golden" style={{ fontWeight: 700, fontSize: '0.9rem' }}>৳{o.totalAmount}</td>
                      <td><span className={`status-pill status-${(o.status || '').toLowerCase()}`}>● {o.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          }
        </div>

        {/* Low Stock */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1rem' }}>⚠️ Low Stock Alert</h3>
          {(dash.lowStockItems || []).length === 0
            ? <p style={{ color: 'var(--text-muted)' }}>✅ All products are well stocked!</p>
            : (dash.lowStockItems || []).map(p => (
              <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.9rem' }}>{p.name}</span>
                <span className={`badge ${p.stock === 0 ? 'badge-danger' : 'badge-warning'}`}>{p.stock} left</span>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
