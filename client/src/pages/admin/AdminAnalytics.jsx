import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../../services/api';

const AdminAnalytics = () => {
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
  if (error) return <div className="admin-page"><div className="alert alert-error">{error}</div></div>;
  if (!dash) return <div className="admin-page"><p>No data found.</p></div>;

  const totalSales = dash.totalSales || 0;
  const avgOrder = dash.totalOrders > 0 ? (totalSales / dash.totalOrders).toFixed(0) : 0;
  const maxSales = Math.max(...(dash.weeklySales || []).map(d => d.sales), 1);
  const totalStatusOrders = Object.values(dash.statusBreakdown || {}).reduce((a, b) => a + b, 0);

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1 className="admin-page-title">Analytics</h1>
        <p className="admin-page-sub">Sales performance and business insights</p>
      </div>

      {/* KPI Row */}
      <div className="kpi-grid" style={{ marginBottom: '2rem' }}>
        {[
          { label: 'Total Revenue', value: `৳${totalSales.toLocaleString()}`, icon: '💰' },
          { label: 'Avg Order Value', value: `৳${Number(avgOrder).toLocaleString()}`, icon: '📊' },
          { label: 'Total Orders', value: dash.totalOrders || 0, icon: '🛒' },
          { label: 'Total Customers', value: dash.totalCustomers || 0, icon: '👥' },
          { label: 'Total Products', value: dash.totalProducts || 0, icon: '📦' },
          { label: 'Open Tickets', value: dash.openTickets || 0, icon: '🎫' },
        ].map(k => (
          <div key={k.label} className="kpi-card">
            <div style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>{k.icon}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>{k.label}</div>
            <div className="text-golden" style={{ fontSize: '1.5rem', fontWeight: 800 }}>{k.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Weekly Chart */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1.5rem', fontSize: '1rem' }}>📈 7-Day Revenue (৳)</h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '160px' }}>
            {(dash.weeklySales || []).map((d, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                {d.sales > 0 && <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>৳{d.sales}</span>}
                <div
                  style={{
                    width: '100%',
                    background: d.sales > 0 ? 'linear-gradient(180deg, #F59E0B, #D97706)' : 'rgba(245,158,11,0.1)',
                    borderRadius: '4px 4px 0 0',
                    height: `${Math.max((d.sales / maxSales) * 130, 4)}px`,
                    transition: 'height 0.5s ease'
                  }}
                ></div>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Order Status Breakdown */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1.5rem', fontSize: '1rem' }}>📊 Order Status Breakdown</h3>
          {Object.entries(dash.statusBreakdown || {}).length === 0
            ? <p style={{ color: 'var(--text-muted)' }}>No orders yet.</p>
            : Object.entries(dash.statusBreakdown || {}).map(([status, count]) => {
              const pct = totalStatusOrders > 0 ? ((count / totalStatusOrders) * 100).toFixed(0) : 0;
              return (
                <div key={status} style={{ marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '0.85rem' }}>
                    <span className={`status-pill status-${status.toLowerCase().replace(' ', '-')}`}>● {status}</span>
                    <span style={{ fontWeight: 600 }}>{count} ({pct}%)</span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg,#F59E0B,#D97706)', borderRadius: '4px', transition: 'width 0.8s ease' }}></div>
                  </div>
                </div>
              );
            })
          }
        </div>
      </div>

      {/* Category Sales */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, marginBottom: '1.5rem', fontSize: '1rem' }}>🏷️ Sales by Category</h3>
        {Object.entries(dash.categorySales || {}).length === 0
          ? <p style={{ color: 'var(--text-muted)' }}>No sales data yet.</p>
          : <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
            {Object.entries(dash.categorySales || {}).map(([cat, sales]) => (
              <div key={cat} className="kpi-card" style={{ flex: '1 1 150px', textAlign: 'center', padding: '1.25rem' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>{cat}</div>
                <div className="text-golden" style={{ fontSize: '1.3rem', fontWeight: 800 }}>৳{sales.toLocaleString()}</div>
              </div>
            ))}
          </div>
        }
      </div>
    </div>
  );
};

export default AdminAnalytics;
