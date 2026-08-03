/**
 * Foodie API Client
 * Unified client interface connecting the frontend to the Node.js Express backend.
 */
const API_BASE = 'https://foodie-backend-production-8149.up.railway.app/api';

const FoodieAPI = {
  // ── Token / user storage ────────────────────────────────────────────────────
  getToken() {
    return localStorage.getItem('foodieToken');
  },
  setToken(token) {
    if (token) localStorage.setItem('foodieToken', token);
    else localStorage.removeItem('foodieToken');
  },
  getUser() {
    const user = localStorage.getItem('foodieUser');
    return user ? JSON.parse(user) : null;
  },
  setUser(user) {
    if (user) localStorage.setItem('foodieUser', JSON.stringify(user));
    else localStorage.removeItem('foodieUser');
  },
  logout() {
    localStorage.removeItem('foodieToken');
    localStorage.removeItem('foodieUser');
  },

  // ── HTTP helper ─────────────────────────────────────────────────────────────
  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const token = this.getToken();

    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, { ...options, headers });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || `Request failed with status ${response.status}`);
      }

      return data;
    } catch (err) {
      console.warn(`[FoodieAPI] Request to ${endpoint} failed:`, err.message);
      if (err.name === 'TypeError' && (err.message.includes('fetch') || err.message.includes('NetworkError'))) {
        throw new Error('Backend server is offline. Please start the Node.js server on port 5000.');
      }
      throw err;
    }
  },

  // ── Auth ────────────────────────────────────────────────────────────────────
  async login(email, password) {
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (res.token) this.setToken(res.token);
    if (res.user)  this.setUser(res.user);
    return res;
  },

  async register(name, phone, email, password) {
    const res = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, phone, email, password }),
    });
    if (res.token) this.setToken(res.token);
    if (res.user)  this.setUser(res.user);
    return res;
  },

  // FIX: was '/auth/me' — the correct route is '/auth/profile'
  async getProfile() {
    return await this.request('/auth/profile');
  },

  // ── Products ────────────────────────────────────────────────────────────────
  async getProducts() {
    return await this.request('/products');
  },

  // ── Bookings ────────────────────────────────────────────────────────────────
  async createBooking(bookingData) {
    return await this.request('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  },

  async getMyBookings() {
    return await this.request('/bookings/my');
  },

  // ── Orders ──────────────────────────────────────────────────────────────────
  // FIX: tax and delivery_charges are now calculated by the server.
  // Only send items; the backend computes the totals.
  async createOrder(items) {
    return await this.request('/orders', {
      method: 'POST',
      body: JSON.stringify({ items }),
    });
  },

  async getMyOrders() {
    return await this.request('/orders/my');
  },

  async getOrder(orderId) {
    return await this.request(`/orders/${orderId}`);
  },
};

/**
 * Toast notification helper
 */
function showToast(message, type = 'info') {
  let toastContainer = document.getElementById('foodie-toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'foodie-toast-container';
    toastContainer.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 10px;
    `;
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  const bgColor = type === 'error' ? '#ea5540' : type === 'success' ? '#2e7d32' : '#ffbe33';
  const textColor = type === 'warning' ? '#000' : '#fff';

  toast.style.cssText = `
    min-width: 250px;
    padding: 12px 20px;
    background-color: ${bgColor};
    color: ${textColor};
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    font-size: 14px;
    font-weight: 500;
    opacity: 0;
    transform: translateY(20px);
    transition: opacity 0.3s ease, transform 0.3s ease;
  `;
  toast.textContent = message;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  }, 10);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
