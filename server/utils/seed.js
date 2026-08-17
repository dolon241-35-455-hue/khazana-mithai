const path = require('path');
const crypto = require('crypto');
const fs = require('fs');

const DATA_DIR = path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const genId = () => crypto.randomBytes(12).toString('hex');
const now = () => new Date().toISOString();
const SECRET = 'bogura_sweets_secret_2024';
const hashPw = (pw) => crypto.createHmac('sha256', SECRET).update(pw).digest('hex');

const write = (name, data) => fs.writeFileSync(path.join(DATA_DIR, `${name}.json`), JSON.stringify(data, null, 2));

console.log('🌱 Khazana Mithai database seeding...');

const products = [
  { _id: genId(), name: 'বগুড়ার বিখ্যাত মিষ্টি দই (500g)', description: 'বগুড়ার ঐতিহ্যবাহী মিষ্টি দই — ঘন, মসৃণ এবং অতুলনীয় স্বাদের। বছরের পর বছর ধরে বগুড়ার মানুষের প্রিয় এই দই একটি অনন্য অভিজ্ঞতা।', price: 120, category: 'দই', image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&auto=format&fit=crop&q=80', stock: 50, rating: 4.9, numReviews: 234, unit: '500g', createdAt: now(), updatedAt: now() },
  { _id: genId(), name: 'বগুড়ার বিখ্যাত মিষ্টি দই (1kg)', description: 'পারিবারিক আয়োজনের জন্য বড় প্যাকেজে বগুড়ার আসল মিষ্টি দই। উৎসব, পার্বণ ও বিশেষ অনুষ্ঠানের জন্য আদর্শ।', price: 220, category: 'দই', image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&auto=format&fit=crop&q=80', stock: 30, rating: 4.9, numReviews: 187, unit: '1kg', createdAt: now(), updatedAt: now() },
  { _id: genId(), name: 'বালিশ মিষ্টি', description: 'বগুড়ার সিগনেচার মিষ্টি — তুলতুলে নরম ছানার তৈরি বালিশ আকৃতির এই মিষ্টি বগুড়ার অনন্য সৃষ্টি।', price: 80, category: 'মিষ্টি', image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600&auto=format&fit=crop&q=80', stock: 40, rating: 4.8, numReviews: 156, unit: 'piece', createdAt: now(), updatedAt: now() },
  { _id: genId(), name: 'কেশর সন্দেশ (12 পিস)', description: 'খাঁটি ছানা ও কেশর দিয়ে তৈরি সুগন্ধি সন্দেশ। হালকা মিষ্টি ও অপূর্ব সুগন্ধে ভরপুর এই সন্দেশ উপহারের জন্য আদর্শ।', price: 180, category: 'সন্দেশ', image: 'https://images.unsplash.com/photo-1464305795204-6f5bbfc7fb81?w=600&auto=format&fit=crop&q=80', stock: 25, rating: 4.7, numReviews: 98, unit: '12 piece', createdAt: now(), updatedAt: now() },
  { _id: genId(), name: 'রসগোল্লা (12 পিস)', description: 'ঐতিহ্যবাহী পদ্ধতিতে তৈরি সাদা তুলতুলে রসগোল্লা। রসে ভরপুর ও অসাধারণ স্বাদের এই রসগোল্লা যেকোনো অনুষ্ঠানে মানানসই।', price: 150, category: 'রসগোল্লা', image: 'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?w=600&auto=format&fit=crop&q=80', stock: 3, rating: 4.7, numReviews: 143, unit: '12 piece', createdAt: now(), updatedAt: now() },
  { _id: genId(), name: 'চমচম (6 পিস)', description: 'লম্বাটে আকৃতির রঙিন চমচম — ছানার ভেতরে খোয়া ও বাদামের পুর দিয়ে তৈরি। দেখতে যেমন সুন্দর খেতেও তেমনই অসাধারণ।', price: 130, category: 'মিষ্টি', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop&q=80', stock: 20, rating: 4.6, numReviews: 87, unit: '6 piece', createdAt: now(), updatedAt: now() },
  { _id: genId(), name: 'কালোজাম (12 পিস)', description: 'গভীর বাদামি রঙের রসালো কালোজাম — গুড় ও ছানার অপূর্ব সমন্বয়। প্রতিটি কামড়ে মিষ্টি রসের ঢেউ।', price: 140, category: 'মিষ্টি', image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&auto=format&fit=crop&q=80', stock: 5, rating: 4.5, numReviews: 72, unit: '12 piece', createdAt: now(), updatedAt: now() },
  { _id: genId(), name: 'পান্তুয়া (12 পিস)', description: 'খোয়া ক্ষীর দিয়ে তৈরি গোলাকার পান্তুয়া। ঘিয়ে ভাজা ও মিষ্টি রসে ভেজানো এই মিষ্টি অনন্য স্বাদের।', price: 130, category: 'মিষ্টি', image: 'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?w=600&auto=format&fit=crop&q=80', stock: 35, rating: 4.4, numReviews: 61, unit: '12 piece', createdAt: now(), updatedAt: now() },
  { _id: genId(), name: 'সাদা দই (500g)', description: 'টাটকা দুধ থেকে তৈরি সাদা দই — হালকা টক-মিষ্টি স্বাদের। স্বাস্থ্যকর ও পুষ্টিগুণে ভরপুর এই দই প্রতিদিনের খাবারের সাথে আদর্শ।', price: 90, category: 'দই', image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&auto=format&fit=crop&q=80', stock: 60, rating: 4.5, numReviews: 119, unit: '500g', createdAt: now(), updatedAt: now() },
  { _id: genId(), name: 'ছানার পায়েস (250ml)', description: 'তাজা ছানা ও ঘন দুধের তৈরি সুস্বাদু পায়েস। এলাচ ও গোলাপজল দিয়ে সুগন্ধ করা এই পায়েস উৎসবের মিষ্টান্ন।', price: 110, category: 'মিষ্টি', image: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=600&auto=format&fit=crop&q=80', stock: 15, rating: 4.8, numReviews: 94, unit: '250ml', createdAt: now(), updatedAt: now() }
];

const users = [
  { _id: genId(), name: 'Admin', email: 'admin@khazanamithai.com', password: hashPw('admin123'), role: 'admin', phone: '01711-000000', address: 'বগুড়া সদর, বগুড়া', isActive: true, createdAt: now(), updatedAt: now() },
  { _id: genId(), name: 'রাহেলা বেগম', email: 'customer@khazanamithai.com', password: hashPw('password123'), role: 'customer', phone: '01812-345678', address: 'শেরপুর রোড, বগুড়া', isActive: true, createdAt: now(), updatedAt: now() }
];

const orders = [
  { _id: genId(), userId: users[1]._id, customerName: users[1].name, customerEmail: users[1].email, items: [{ productId: products[0]._id, name: products[0].name, price: 120, quantity: 2, image: products[0].image, total: 240 }], totalAmount: 240, deliveryAddress: 'শেরপুর রোড, বগুড়া', paymentMethod: 'Cash on Delivery', status: 'Delivered', createdAt: now(), updatedAt: now() },
  { _id: genId(), userId: users[1]._id, customerName: users[1].name, customerEmail: users[1].email, items: [{ productId: products[2]._id, name: products[2].name, price: 80, quantity: 3, image: products[2].image, total: 240 }, { productId: products[4]._id, name: products[4].name, price: 150, quantity: 1, image: products[4].image, total: 150 }], totalAmount: 390, deliveryAddress: 'শেরপুর রোড, বগুড়া', paymentMethod: 'Cash on Delivery', status: 'Processing', createdAt: now(), updatedAt: now() },
  { _id: genId(), userId: users[1]._id, customerName: users[1].name, customerEmail: users[1].email, items: [{ productId: products[3]._id, name: products[3].name, price: 180, quantity: 2, image: products[3].image, total: 360 }], totalAmount: 360, deliveryAddress: 'শেরপুর রোড, বগুড়া', paymentMethod: 'Cash on Delivery', status: 'Pending', createdAt: now(), updatedAt: now() }
];

const tickets = [
  { _id: genId(), userId: users[1]._id, customerName: users[1].name, customerEmail: users[1].email, subject: 'অর্ডার ডেলিভারি সম্পর্কে', category: 'অর্ডার', message: 'আমার অর্ডারটি কখন ডেলিভারি হবে? ২ দিন হয়ে গেছে।', status: 'In Progress', replies: [{ sender: 'admin', senderName: 'Admin', message: 'আপনার অর্ডারটি প্রক্রিয়াধীন আছে। আগামীকালের মধ্যে ডেলিভারি হয়ে যাবে। ধন্যবাদ।', createdAt: now() }], createdAt: now(), updatedAt: now() },
  { _id: genId(), userId: users[1]._id, customerName: users[1].name, customerEmail: users[1].email, subject: 'মিষ্টি দইয়ের মেয়াদ', category: 'পণ্য', message: 'মিষ্টি দই কতদিন ভালো থাকে? ফ্রিজে রাখলে কতদিন?', status: 'Open', replies: [], createdAt: now(), updatedAt: now() }
];

write('Product', products);
write('User', users);
write('Order', orders);
write('SupportTicket', tickets);

console.log('✅ Products:', products.length, 'টি পণ্য সংরক্ষিত');
console.log('✅ Users:', users.length, 'জন user তৈরি');
console.log('✅ Orders:', orders.length, 'টি নমুনা অর্ডার');
console.log('✅ Tickets:', tickets.length, 'টি সাপোর্ট টিকেট');
console.log('\n🎉 Seeding সম্পন্ন!');
console.log('\nDemo accounts:');
console.log('  Admin: admin@khazanamithai.com / admin123');
console.log('  Customer: customer@khazanamithai.com / password123');
