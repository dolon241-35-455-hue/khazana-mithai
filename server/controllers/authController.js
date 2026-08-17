const crypto = require('crypto');
const User = require('../models/User');
const SECRET = process.env.JWT_SECRET || 'bogura_sweets_secret_2024';

const hashPw = (pw) => crypto.createHmac('sha256', SECRET).update(pw).digest('hex');

const makeToken = (payload) => {
  const h = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const p = Buffer.from(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + 30 * 86400 })).toString('base64url');
  const s = crypto.createHmac('sha256', SECRET).update(`${h}.${p}`).digest('base64url');
  return `${h}.${p}.${s}`;
};

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: 'সকল তথ্য প্রদান করুন' });
    if (password.length < 6) return res.status(400).json({ success: false, message: 'Password কমপক্ষে ৬ অক্ষর' });
    if (await User.findOne({ email })) return res.status(400).json({ success: false, message: 'এই Email ইতোমধ্যে নিবন্ধিত' });
    const user = await User.create({ name, email, password: hashPw(password), role: 'customer', phone: '', address: '', isActive: true });
    const token = makeToken({ id: user._id, name: user.name, email: user.email, role: user.role });
    res.status(201).json({ success: true, message: 'অ্যাকাউন্ট তৈরি হয়েছে', token, user: { _id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email ও password দিন' });
    const user = await User.findOne({ email });
    if (!user || user.password !== hashPw(password)) return res.status(401).json({ success: false, message: 'Email বা password ভুল' });
    const token = makeToken({ id: user._id, name: user.name, email: user.email, role: user.role });
    res.json({ success: true, message: 'স্বাগতম!', token, user: { _id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User পাওয়া যায়নি' });
    res.json({ success: true, data: { _id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone || '', address: user.address || '' } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

module.exports = { registerUser, loginUser, getMe };
