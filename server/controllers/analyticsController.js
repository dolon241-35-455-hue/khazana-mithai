const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const SupportTicket = require('../models/SupportTicket');

const getDashboardAnalytics = async (req, res) => {
  try {
    const [orders, users, products, tickets] = await Promise.all([
      Order.find({}), User.find({ role: 'customer' }), Product.find({}), SupportTicket.find({})
    ]);
    const activeOrders = orders.filter(o => o.status !== 'Cancelled');
    const totalSales = activeOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
    const statusBreakdown = {};
    orders.forEach(o => { statusBreakdown[o.status] = (statusBreakdown[o.status] || 0) + 1; });
    const now = new Date();
    const weeklySales = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now); d.setDate(d.getDate() - i);
      const dayStr = d.toISOString().split('T')[0];
      const dayOrders = activeOrders.filter(o => o.createdAt && o.createdAt.startsWith(dayStr));
      const dayLabel = ['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'][d.getDay()];
      weeklySales.push({ date: dayStr, day: dayLabel, sales: dayOrders.reduce((s, o) => s + (o.totalAmount || 0), 0), orders: dayOrders.length });
    }
    const catSales = {};
    activeOrders.forEach(o => {
      (o.items || []).forEach(item => {
        const prod = products.find(p => p._id === item.productId);
        const cat = prod ? prod.category : 'অন্যান্য';
        catSales[cat] = (catSales[cat] || 0) + (item.total || 0);
      });
    });
    res.json({
      success: true,
      data: {
        totalSales, totalOrders: orders.length, totalCustomers: users.length,
        activeUsers: users.filter(u => u.isActive).length,
        totalProducts: products.length, lowStockProducts: products.filter(p => p.stock <= 5).length,
        openTickets: tickets.filter(t => ['Open','In Progress'].includes(t.status)).length,
        statusBreakdown, weeklySales, categorySales: catSales,
        recentOrders: orders.sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)).slice(0,5),
        lowStockItems: products.filter(p => p.stock <= 5).slice(0,6)
      }
    });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

module.exports = { getDashboardAnalytics };
