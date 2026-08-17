import React, { useState, useEffect } from 'react';
import { ticketAPI } from '../../services/api';
import { ChevronDown, Send } from 'lucide-react';

const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];
const statusStyle = {
  Open: 'status-open', 'In Progress': 'status-in-progress',
  Resolved: 'status-resolved', Closed: 'status-closed'
};

const AdminTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [replies, setReplies] = useState({});
  const [filter, setFilter] = useState('All');

  const load = () => {
    ticketAPI.getAll()
      .then(res => setTickets(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handleReply = async (ticketId) => {
    const msg = replies[ticketId] || '';
    if (!msg.trim()) return;
    try {
      await ticketAPI.reply(ticketId, msg);
      setReplies(prev => ({ ...prev, [ticketId]: '' }));
      load();
    } catch (err) { alert(err.message); }
  };

  const handleStatus = async (ticketId, status) => {
    try {
      await ticketAPI.updateStatus(ticketId, status);
      setTickets(prev => prev.map(t => t._id === ticketId ? { ...t, status } : t));
    } catch (err) { alert(err.message); }
  };

  const filtered = filter === 'All' ? tickets : tickets.filter(t => t.status === filter);

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1 className="admin-page-title">Support Tickets</h1>
        <p className="admin-page-sub">Respond to customer support requests ({tickets.length} total)</p>
      </div>

      <div className="category-tabs" style={{ justifyContent: 'flex-start', marginBottom: '1.5rem' }}>
        {['All', ...STATUSES].map(f => (
          <button key={f} className={`category-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f} ({f === 'All' ? tickets.length : tickets.filter(t => t.status === f).length})
          </button>
        ))}
      </div>

      {loading ? <div className="spinner"></div> : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎫</div>
          <p>No support tickets found.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filtered.map(ticket => (
            <div key={ticket._id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {/* Header */}
              <div
                style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                onClick={() => setExpanded(expanded === ticket._id ? null : ticket._id)}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 600 }}>{ticket.subject}</span>
                    <span className={`status-pill ${statusStyle[ticket.status] || 'status-open'}`}>● {ticket.status}</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {ticket.customerName} • {ticket.category} • {new Date(ticket.createdAt).toLocaleDateString()}
                    {ticket.replies?.length > 0 && <span style={{ marginLeft: '8px', color: 'var(--color-primary)' }}>💬 {ticket.replies.length} replies</span>}
                  </div>
                </div>
                <ChevronDown size={20} style={{ color: 'var(--text-muted)', transform: expanded === ticket._id ? 'rotate(180deg)' : 'none', transition: '0.3s', flexShrink: 0 }} />
              </div>

              {/* Expanded Content */}
              {expanded === ticket._id && (
                <div style={{ padding: '0 1.25rem 1.25rem', borderTop: '1px solid var(--border)' }}>
                  {/* Original message */}
                  <div style={{ background: 'rgba(245,158,11,0.05)', border: '1px solid var(--border)', padding: '12px', borderRadius: '8px', margin: '1rem 0', fontSize: '0.9rem' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Customer Message:</div>
                    <p>{ticket.message}</p>
                  </div>

                  {/* Replies */}
                  {(ticket.replies || []).map((r, i) => (
                    <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '0.75rem' }}>
                      <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: r.sender === 'admin' ? '#9D174D' : '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.68rem', color: 'white', flexShrink: 0, fontWeight: 700 }}>
                        {r.sender === 'admin' ? 'ADM' : 'USR'}
                      </div>
                      <div style={{ flex: 1, background: 'rgba(255,255,255,0.03)', padding: '10px 14px', borderRadius: '8px' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                          {r.senderName} • {new Date(r.createdAt).toLocaleDateString()}
                        </div>
                        <p style={{ fontSize: '0.88rem' }}>{r.message}</p>
                      </div>
                    </div>
                  ))}

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                    <select
                      value={ticket.status}
                      onChange={e => handleStatus(ticket._id, e.target.value)}
                      style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'var(--text-primary)', borderRadius: '8px', padding: '8px 12px', fontFamily: 'inherit', cursor: 'pointer' }}
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <div style={{ flex: 1, display: 'flex', gap: '8px', minWidth: '200px' }}>
                      <input
                        className="form-input"
                        value={replies[ticket._id] || ''}
                        onChange={e => setReplies(prev => ({ ...prev, [ticket._id]: e.target.value }))}
                        placeholder="Type admin reply..."
                        onKeyDown={e => e.key === 'Enter' && handleReply(ticket._id)}
                      />
                      <button onClick={() => handleReply(ticket._id)} className="btn btn-primary">
                        <Send size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminTickets;
