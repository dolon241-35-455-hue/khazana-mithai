const BASE_URL = '/api';

const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('bogura_token');
  const config = {
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
    ...options
  };
  const response = await fetch(`${BASE_URL}${endpoint}`, config);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Something went wrong');
  return data;
};

export const authAPI = {
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/auth/me')
};

export const productAPI = {
  getAll: (params = {}) => { const q = new URLSearchParams(params).toString(); return request(`/products${q ? '?' + q : ''}`); },
  getById: (id) => request(`/products/${id}`),
  create: (body) => request('/products', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => request(`/products/${id}`, { method: 'DELETE' })
};

export const orderAPI = {
  create: (body) => request('/orders', { method: 'POST', body: JSON.stringify(body) }),
  getMyOrders: () => request('/orders/my-orders'),
  getAll: () => request('/orders'),
  getById: (id) => request(`/orders/${id}`),
  updateStatus: (id, status) => request(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) })
};

export const userAPI = {
  getAll: () => request('/users'),
  getById: (id) => request(`/users/${id}`),
  updateProfile: (body) => request('/users/profile', { method: 'PUT', body: JSON.stringify(body) })
};

export const ticketAPI = {
  create: (body) => request('/tickets', { method: 'POST', body: JSON.stringify(body) }),
  getMyTickets: () => request('/tickets/my-tickets'),
  getAll: () => request('/tickets'),
  getById: (id) => request(`/tickets/${id}`),
  reply: (id, message) => request(`/tickets/${id}/reply`, { method: 'POST', body: JSON.stringify({ message }) }),
  updateStatus: (id, status) => request(`/tickets/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) })
};

export const analyticsAPI = {
  getDashboard: () => request('/analytics/dashboard')
};
