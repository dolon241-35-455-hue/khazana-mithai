const Order = require('../models/Order');
const Product = require('../models/Product');

const createOrder = async (req, res) => {
  try {
    const { items, deliveryAddress, paymentMethod } = req.body;
    if (!items || !items.length || !deliveryAddress || !paymentMethod)
      return res.status(400).json({ success: false, message: 'অর্ডার তথ্য অসম্পূর্ণ' });
    let totalAmount = 0;
    const orderItems = [];
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) return res.status(404).json({ success: false, message: 'পণ্য পাওয়া যায়নি' });
      if (product.stock < item.quantity) return res.status(400).json({ success: false, message: `${product.name} এর স্টক নেই` });
      product.stock -= item.quantity;
      await product.save();
      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;
      orderItems.push({ productId: product._id, name: product.name, price: product.price, quantity: item.quantity, image: product.image, total: itemTotal });
    }
    const order = await Order.create({ userId: req.user.id, customerName: req.user.name, customerEmail: req.user.email, items: orderItems, totalAmount, deliveryAddress, paymentMethod, status: 'Pending' });
    res.status(201).json({ success: true, message: 'অর্ডার সফল!', data: order });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id });
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ success: true, count: orders.length, data: orders });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({});
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ success: true, count: orders.length, data: orders });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'অর্ডার পাওয়া যায়নি' });
    if (req.user.role !== 'admin' && order.userId !== req.user.id) return res.status(403).json({ success: false, message: 'অনুমতি নেই' });
    res.json({ success: true, data: order });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'অর্ডার পাওয়া যায়নি' });
    const { status } = req.body;
    const valid = ['Pending','Confirmed','Processing','Shipped','Delivered','Cancelled'];
    if (!valid.includes(status)) return res.status(400).json({ success: false, message: 'অবৈধ status' });
    order.status = status;
    const updated = await order.save();
    res.json({ success: true, message: 'Status আপডেট হয়েছে', data: updated });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

module.exports = { createOrder, getMyOrders, getAllOrders, getOrderById, updateOrderStatus };
