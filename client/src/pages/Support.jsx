import React, { useState, useEffect } from 'react';
import { MessageSquare, Plus, X } from 'lucide-react';
import { ticketAPI } from '../services/api';

const Support = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [replyMsg, setReplyMsg] = useState('');
  
  const [formData, setFormData] = useState({ subject: '', category: 'Order', message: '' });

  const fetchTickets = () => {
    ticketAPI.getMyTickets().then(setTickets).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetchTickets(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await ticketAPI.create(formData);
      setIsModalOpen(false);
      setFormData({ subject: '', category: 'Order', message: '' });
      fetchTickets();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReply = async (ticketId) => {
    if (!replyMsg.trim()) return;
    try {
      await ticketAPI.reply(ticketId, replyMsg);
      setReplyMsg('');
      fetchTickets();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container section">
      <div className="flex justify-between align-center" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="section-title">Support</h1>
          <div className="divider" style={{ margin: '0.5rem 0 0' }}></div>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}><Plus size={18} /> New Ticket</button>
      </div>

      {loading ? <div className="spinner"></div> : tickets.length === 0 ? (
        <div className="card text-center" style={{ padding: '4rem 2rem' }}>
          <MessageSquare size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 1rem' }} />
          <h3 style={{ color: 'var(--text-secondary)' }}>You don't have any support tickets</h3>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {tickets.map(ticket => (
            <div key={ticket._id} className="card" style={{ padding: '0', overflow: 'hidden' }}>
              <div className="flex justify-between align-center" style={{ padding: '1.5rem', cursor: 'pointer', background: expandedId === ticket._id ? 'rgba(255,255,255,0.02)' : 'transparent' }} onClick={() => setExpandedId(expandedId === ticket._id ? null : ticket._id)}>
                <div>
                  <h4 style={{ margin: '0 0 0.5rem', fontSize: '1.125rem' }}>{ticket.subject}</h4>
                  <div className="flex align-center" style={{ gap: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    <span>{ticket.category}</span>
                    <span>•</span>
                    <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <span className={`status-pill status-${ticket.status.toLowerCase()}`}>{ticket.status}</span>
              </div>
              
              {expandedId === ticket._id && (
                <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {ticket.messages.map((msg, idx) => (
                      <div key={idx} style={{ padding: '1rem', borderRadius: 'var(--radius)', background: msg.isAdmin ? 'rgba(245, 158, 11, 0.1)' : 'rgba(255, 255, 255, 0.05)', border: `1px solid ${msg.isAdmin ? 'var(--color-primary)' : 'var(--border)'}`, marginLeft: msg.isAdmin ? '2rem' : '0', marginRight: msg.isAdmin ? '0' : '2rem' }}>
                        <div className="flex justify-between" style={{ marginBottom: '0.5rem', fontSize: '0.875rem', color: msg.isAdmin ? 'var(--color-primary)' : 'var(--text-muted)' }}>
                          <strong>{msg.senderName} {msg.isAdmin && '(Admin)'}</strong>
                          <span>{new Date(msg.createdAt).toLocaleString()}</span>
                        </div>
                        <p style={{ margin: 0, lineHeight: '1.5' }}>{msg.message}</p>
                      </div>
                    ))}
                  </div>
                  
                  {ticket.status !== 'Closed' && ticket.status !== 'Resolved' && (
                    <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                      <input type="text" className="form-input" placeholder="Write a reply..." value={replyMsg} onChange={e => setReplyMsg(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleReply(ticket._id)} />
                      <button className="btn btn-primary" onClick={() => handleReply(ticket._id)}>Send</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 style={{ margin: 0 }}>New Support Ticket</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setIsModalOpen(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-group">
                <label className="form-label">Subject</label>
                <input type="text" className="form-input" required value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                  <option>Order</option><option>Product</option><option>Delivery</option><option>Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Details</label>
                <textarea className="form-textarea" rows="4" required value={formData.message} onChange={e => setFormData({ ...formData, message: e.target.value })}></textarea>
              </div>
              <div className="flex justify-end" style={{ gap: '1rem', marginTop: '2rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Support;
