const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const authController = require('./controllers/authController');
const productController = require('./controllers/productController');
const orderController = require('./controllers/orderController');
const userController = require('./controllers/userController');
const ticketController = require('./controllers/ticketController');
const analyticsController = require('./controllers/analyticsController');
const { protect } = require('./middleware/authMiddleware');
const { adminOnly } = require('./middleware/adminMiddleware');

const PORT = process.env.PORT || 5001;

const setJsonHeaders = (res, code = 200) => {
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization'
  });
};

const parseBody = (req) => new Promise((resolve) => {
  let body = '';
  req.on('data', c => body += c);
  req.on('end', () => { try { resolve(body ? JSON.parse(body) : {}); } catch { resolve({}); } });
});

const wrap = (res) => {
  let code = 200;
  return {
    status(c) { code = c; return this; },
    json(data) { setJsonHeaders(res, code); res.end(JSON.stringify(data)); }
  };
};

const MIME = {
  '.html':'text/html', '.js':'application/javascript', '.css':'text/css',
  '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg',
  '.jpeg':'image/jpeg', '.ico':'image/x-icon', '.json':'application/json',
  '.woff':'font/woff', '.woff2':'font/woff2', '.ttf':'font/ttf', '.map':'application/json'
};

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin':'*', 'Access-Control-Allow-Methods':'GET,POST,PUT,DELETE,OPTIONS', 'Access-Control-Allow-Headers':'Content-Type,Authorization' });
    return res.end();
  }
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;
  const method = req.method;
  req.query = parsed.query || {};
  req.body = await parseBody(req);
  const eRes = wrap(res);
  const runAuth = (admin = false) => new Promise(resolve => {
    protect(req, eRes, () => {
      if (admin) adminOnly(req, eRes, () => resolve(true));
      else resolve(true);
    });
  });
  try {
    // Health
    if (pathname === '/api/health' && method === 'GET') return eRes.json({ success: true, message: 'Khazana Mithai API চলছে', timestamp: new Date().toISOString() });
    // Auth
    if (pathname === '/api/auth/register' && method === 'POST') return authController.registerUser(req, eRes);
    if (pathname === '/api/auth/login' && method === 'POST') return authController.loginUser(req, eRes);
    if (pathname === '/api/auth/me' && method === 'GET') { if (await runAuth()) return authController.getMe(req, eRes); return; }
    // Products
    if (pathname === '/api/products' && method === 'GET') return productController.getProducts(req, eRes);
    if (pathname === '/api/products' && method === 'POST') { if (await runAuth(true)) return productController.createProduct(req, eRes); return; }
    if (pathname.match(/^\/api\/products\/[^/]+$/) && method === 'GET') { req.params = { id: pathname.split('/')[3] }; return productController.getProductById(req, eRes); }
    if (pathname.match(/^\/api\/products\/[^/]+$/) && method === 'PUT') { req.params = { id: pathname.split('/')[3] }; if (await runAuth(true)) return productController.updateProduct(req, eRes); return; }
    if (pathname.match(/^\/api\/products\/[^/]+$/) && method === 'DELETE') { req.params = { id: pathname.split('/')[3] }; if (await runAuth(true)) return productController.deleteProduct(req, eRes); return; }
    // Orders
    if (pathname === '/api/orders' && method === 'POST') { if (await runAuth()) return orderController.createOrder(req, eRes); return; }
    if (pathname === '/api/orders/my-orders' && method === 'GET') { if (await runAuth()) return orderController.getMyOrders(req, eRes); return; }
    if (pathname === '/api/orders' && method === 'GET') { if (await runAuth(true)) return orderController.getAllOrders(req, eRes); return; }
    if (pathname.match(/^\/api\/orders\/[^/]+\/status$/) && method === 'PUT') { req.params = { id: pathname.split('/')[3] }; if (await runAuth(true)) return orderController.updateOrderStatus(req, eRes); return; }
    if (pathname.match(/^\/api\/orders\/[^/]+$/) && method === 'GET') { req.params = { id: pathname.split('/')[3] }; if (await runAuth()) return orderController.getOrderById(req, eRes); return; }
    // Users
    if (pathname === '/api/users' && method === 'GET') { if (await runAuth(true)) return userController.getUsers(req, eRes); return; }
    if (pathname === '/api/users/profile' && method === 'PUT') { if (await runAuth()) return userController.updateProfile(req, eRes); return; }
    if (pathname.match(/^\/api\/users\/[^/]+$/) && method === 'GET') { req.params = { id: pathname.split('/')[3] }; if (await runAuth(true)) return userController.getUserById(req, eRes); return; }
    // Tickets
    if (pathname === '/api/tickets' && method === 'POST') { if (await runAuth()) return ticketController.createTicket(req, eRes); return; }
    if (pathname === '/api/tickets/my-tickets' && method === 'GET') { if (await runAuth()) return ticketController.getMyTickets(req, eRes); return; }
    if (pathname === '/api/tickets' && method === 'GET') { if (await runAuth(true)) return ticketController.getAllTickets(req, eRes); return; }
    if (pathname.match(/^\/api\/tickets\/[^/]+\/reply$/) && method === 'POST') { req.params = { id: pathname.split('/')[3] }; if (await runAuth()) return ticketController.replyToTicket(req, eRes); return; }
    if (pathname.match(/^\/api\/tickets\/[^/]+\/status$/) && method === 'PUT') { req.params = { id: pathname.split('/')[3] }; if (await runAuth(true)) return ticketController.updateTicketStatus(req, eRes); return; }
    if (pathname.match(/^\/api\/tickets\/[^/]+$/) && method === 'GET') { req.params = { id: pathname.split('/')[3] }; if (await runAuth()) return ticketController.getTicketById(req, eRes); return; }
    // Analytics
    if (pathname === '/api/analytics/dashboard' && method === 'GET') { if (await runAuth(true)) return analyticsController.getDashboardAnalytics(req, eRes); return; }
    // Static files from client/dist
    const distDir = path.join(__dirname, '..', 'client', 'dist');
    const tryFile = (fp) => {
      if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
        const ext = path.extname(fp).toLowerCase();
        const mime = MIME[ext] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': mime, 'Access-Control-Allow-Origin': '*' });
        res.end(fs.readFileSync(fp));
        return true;
      }
      return false;
    };
    if (tryFile(path.join(distDir, pathname))) return;
    const indexPath = path.join(distDir, 'index.html');
    if (fs.existsSync(indexPath)) {
      res.writeHead(200, { 'Content-Type': 'text/html', 'Access-Control-Allow-Origin': '*' });
      return res.end(fs.readFileSync(indexPath));
    }
    eRes.status(404).json({ success: false, message: `Route not found: ${method} ${pathname}` });
  } catch (err) {
    console.error('[Error]', err.message);
    eRes.status(500).json({ success: false, message: err.message });
  }
});

server.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log(`🍮 Khazana Mithai Server চলছে — port ${PORT}`);
  console.log(`🔗 API: http://localhost:${PORT}/api`);
  console.log(`🌐 Website: http://localhost:${PORT}`);
  console.log('='.repeat(50));
});
