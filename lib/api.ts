// lib/api.ts
import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token automatically
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('auth-storage');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        const token = parsed?.state?.user?.token;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch {}
    }
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('auth-storage');
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

// ─── AUTH ───────────────────────────────────────
export const authApi = {
  register: (data: { firstName: string; lastName: string; email: string; password: string; phone: string; address?: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
};

// ─── PRODUCTS ───────────────────────────────────
export const productApi = {
  getAll: (params?: { page?: number; size?: number; sortBy?: string; direction?: string }) =>
    api.get('/products', { params }),
  getById: (id: number) => api.get(`/products/${id}`),
  getByCategory: (categoryId: number, params?: { page?: number; size?: number }) =>
    api.get(`/products/category/${categoryId}`, { params }),
  search: (keyword: string, params?: { page?: number; size?: number }) =>
    api.get('/products/search', { params: { keyword, ...params } }),
  getLatest: () => api.get('/products/latest'),
  create: (data: object) => api.post('/products', data),
  update: (id: number, data: object) => api.put(`/products/${id}`, data),
  delete: (id: number) => api.delete(`/products/${id}`),
};

// ─── CATEGORIES ─────────────────────────────────
export const categoryApi = {
  getAll: () => api.get('/categories'),
  getById: (id: number) => api.get(`/categories/${id}`),
  create: (data: object) => api.post('/categories', data),
  update: (id: number, data: object) => api.put(`/categories/${id}`, data),
  delete: (id: number) => api.delete(`/categories/${id}`),
};

// ─── CART ────────────────────────────────────────
export const cartApi = {
  getCart: () => api.get('/cart'),
  addItem: (data: { productId: number; quantity: number }) =>
    api.post('/cart/items', data),
  updateItem: (itemId: number, data: { quantity: number }) =>
    api.put(`/cart/items/${itemId}`, data),
  removeItem: (itemId: number) => api.delete(`/cart/items/${itemId}`),
  clearCart: () => api.delete('/cart'),
};

// ─── ORDERS ──────────────────────────────────────
export const orderApi = {
  placeOrder: (data: object) => api.post('/orders', data),
  getMyOrders: () => api.get('/orders/my-orders'),
  getById: (id: number) => api.get(`/orders/${id}`),
  getAllAdmin: (params?: { page?: number; size?: number }) =>
    api.get('/orders/admin/all', { params }),
  updateStatus: (id: number, status: string) =>
    api.patch(`/orders/admin/${id}/status`, { status }),
};

export default api;
