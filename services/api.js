import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('auth_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  login: (email, password) => api.post('/api/auth/login', { email, password }).then((r) => r.data),
  me: () => api.get('/api/auth/me').then((r) => r.data),
  logout: () => api.post('/api/auth/logout').catch(() => {}),
};

export const callsApi = {
  getToken: () => api.get('/api/calls/token').then((r) => r.data),
  list: (filter = 'all', search = '') =>
    api.get('/api/calls', { params: { filter, search: search || undefined } }).then((r) => r.data),
  get: (id) => api.get(`/api/calls/${id}`).then((r) => r.data),
  unreadCount: () => api.get('/api/calls/unread-count').then((r) => r.data),
  update: (id, data) => api.patch(`/api/calls/${id}`, data).then((r) => r.data),
  markAllRead: () => api.post('/api/calls/mark-all-read'),
  remove: (id) => api.delete(`/api/calls/${id}`),
};

export const contactsApi = {
  list: (search = '', favoritesOnly = false) =>
    api.get('/api/contacts', { params: { search, favorites_only: favoritesOnly } }).then((r) => r.data),
  get: (id) => api.get(`/api/contacts/${id}`).then((r) => r.data),
  create: (data) => api.post('/api/contacts', data).then((r) => r.data),
  update: (id, data) => api.patch(`/api/contacts/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/api/contacts/${id}`),
};

export const messagesApi = {
  conversations: () => api.get('/api/messages/conversations').then((r) => r.data),
  thread: (phoneNumber) =>
    api.get(`/api/messages/thread/${encodeURIComponent(phoneNumber)}`).then((r) => r.data),
  send: (toNumber, body) =>
    api.post('/api/messages/send', { to_number: toNumber, body }).then((r) => r.data),
  deleteThread: (phoneNumber) =>
    api.delete(`/api/messages/thread/${encodeURIComponent(phoneNumber)}`),
};

export default api;
