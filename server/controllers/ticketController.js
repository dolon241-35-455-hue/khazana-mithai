const SupportTicket = require('../models/SupportTicket');

const createTicket = async (req, res) => {
  try {
    const { subject, category, message } = req.body;
    if (!subject || !message) return res.status(400).json({ success: false, message: 'বিষয় ও বার্তা প্রয়োজন' });
    const ticket = await SupportTicket.create({ userId: req.user.id, customerName: req.user.name, customerEmail: req.user.email, subject, category: category || 'General', message, status: 'Open', replies: [] });
    res.status(201).json({ success: true, message: 'টিকেট তৈরি হয়েছে', data: ticket });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const getMyTickets = async (req, res) => {
  try {
    const tickets = await SupportTicket.find({ userId: req.user.id });
    tickets.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ success: true, count: tickets.length, data: tickets });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const getAllTickets = async (req, res) => {
  try {
    const tickets = await SupportTicket.find({});
    tickets.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ success: true, count: tickets.length, data: tickets });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const getTicketById = async (req, res) => {
  try {
    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'টিকেট পাওয়া যায়নি' });
    if (req.user.role !== 'admin' && ticket.userId !== req.user.id) return res.status(403).json({ success: false, message: 'অনুমতি নেই' });
    res.json({ success: true, data: ticket });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const replyToTicket = async (req, res) => {
  try {
    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'টিকেট পাওয়া যায়নি' });
    const { message } = req.body;
    if (!message) return res.status(400).json({ success: false, message: 'বার্তা দিন' });
    if (!Array.isArray(ticket.replies)) ticket.replies = [];
    ticket.replies.push({ sender: req.user.role === 'admin' ? 'admin' : 'customer', senderName: req.user.name, message, createdAt: new Date().toISOString() });
    if (req.user.role === 'admin' && ticket.status === 'Open') ticket.status = 'In Progress';
    await ticket.save();
    res.json({ success: true, message: 'রিপ্লাই পাঠানো হয়েছে', data: ticket });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const updateTicketStatus = async (req, res) => {
  try {
    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'টিকেট পাওয়া যায়নি' });
    const { status } = req.body;
    if (!['Open','In Progress','Resolved','Closed'].includes(status)) return res.status(400).json({ success: false, message: 'অবৈধ status' });
    ticket.status = status;
    await ticket.save();
    res.json({ success: true, message: 'আপডেট হয়েছে', data: ticket });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

module.exports = { createTicket, getMyTickets, getAllTickets, getTicketById, replyToTicket, updateTicketStatus };
