const User = require('../models/User');
const Order = require('../models/Order');
const SupportTicket = require('../models/SupportTicket');

const getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'customer' });
    res.json({ success: true, count: users.length, data: users.map(u => ({ _id: u._id, name: u.name, email: u.email, phone: u.phone, address: u.address, isActive: u.isActive, createdAt: u.createdAt })) });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User পাওয়া যায়নি' });
    const orders = await Order.find({ userId: user._id });
    const tickets = await SupportTicket.find({ userId: user._id });
    res.json({ success: true, data: { user: { _id: user._id, name: user.name, email: user.email, phone: user.phone, address: user.address, isActive: user.isActive, createdAt: user.createdAt }, orders, tickets } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User পাওয়া যায়নি' });
    const { name, phone, address } = req.body;
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (address !== undefined) user.address = address;
    const updated = await user.save();
    res.json({ success: true, message: 'প্রোফাইল আপডেট হয়েছে', data: { _id: updated._id, name: updated.name, email: updated.email, phone: updated.phone, address: updated.address } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

module.exports = { getUsers, getUserById, updateProfile };
