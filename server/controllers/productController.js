const Product = require('../models/Product');

const getProducts = async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, sort, inStock } = req.query;
    let products = await Product.find({});
    if (search) {
      const q = search.toLowerCase();
      products = products.filter(p => p.name.toLowerCase().includes(q) || (p.description||'').toLowerCase().includes(q) || (p.category||'').toLowerCase().includes(q));
    }
    if (category && category !== 'সব') products = products.filter(p => p.category === category);
    if (minPrice) products = products.filter(p => p.price >= Number(minPrice));
    if (maxPrice) products = products.filter(p => p.price <= Number(maxPrice));
    if (inStock === 'true') products = products.filter(p => p.stock > 0);
    if (sort === 'price-low') products.sort((a, b) => a.price - b.price);
    else if (sort === 'price-high') products.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') products.sort((a, b) => (b.rating||0) - (a.rating||0));
    else products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const categories = await Product.distinct('category');
    res.json({ success: true, count: products.length, categories, data: products });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'পণ্য পাওয়া যায়নি' });
    res.json({ success: true, data: product });
  } catch (e) { res.status(500).json({ success: false, message: 'Invalid ID' }); }
};

const createProduct = async (req, res) => {
  try {
    const { name, description, price, category, image, stock, rating, unit } = req.body;
    if (!name || !description || price === undefined || !category || !image || stock === undefined)
      return res.status(400).json({ success: false, message: 'সকল তথ্য দিন' });
    const product = await Product.create({ name, description, price: Number(price), category, image, stock: Number(stock), rating: rating ? Number(rating) : 4.5, numReviews: 0, unit: unit || 'piece' });
    res.status(201).json({ success: true, message: 'পণ্য যোগ হয়েছে', data: product });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'পণ্য পাওয়া যায়নি' });
    const { name, description, price, category, image, stock, rating, unit } = req.body;
    if (name) product.name = name;
    if (description) product.description = description;
    if (price !== undefined) product.price = Number(price);
    if (category) product.category = category;
    if (image) product.image = image;
    if (stock !== undefined) product.stock = Number(stock);
    if (rating !== undefined) product.rating = Number(rating);
    if (unit) product.unit = unit;
    const updated = await product.save();
    res.json({ success: true, message: 'আপডেট হয়েছে', data: updated });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'পণ্য পাওয়া যায়নি' });
    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'মুছে ফেলা হয়েছে' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
