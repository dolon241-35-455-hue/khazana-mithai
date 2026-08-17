const crypto = require('crypto');
const SECRET = process.env.JWT_SECRET || 'bogura_sweets_secret_2024';

const verifyToken = (token) => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [h, p, s] = parts;
    const exp = crypto.createHmac('sha256', SECRET).update(`${h}.${p}`).digest('base64url');
    if (exp !== s) return null;
    const data = JSON.parse(Buffer.from(p, 'base64url').toString());
    if (data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch { return null; }
};

const protect = (req, res, next) => {
  const auth = req.headers['authorization'];
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ success: false, message: 'লগইন করুন' });
  const decoded = verifyToken(auth.split(' ')[1]);
  if (!decoded) return res.status(401).json({ success: false, message: 'Token মেয়াদোত্তীর্ণ' });
  req.user = decoded;
  next();
};

module.exports = { protect, verifyToken };
