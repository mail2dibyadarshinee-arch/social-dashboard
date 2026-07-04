import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

export const AccountsAPI = {
  list: () => api.get('/accounts').then((r) => r.data),
  get: (id) => api.get(`/accounts/${id}`).then((r) => r.data),
  create: (payload) => api.post('/accounts', payload).then((r) => r.data),
  remove: (id) => api.delete(`/accounts/${id}`),
  sync: (id) => api.post(`/accounts/${id}/sync`).then((r) => r.data),
};

export const MetricsAPI = {
  forAccount: (id, range = '30d') => api.get(`/metrics/${id}`, { params: { range } }).then((r) => r.data),
};

export const PostsAPI = {
  forAccount: (id, opts = {}) => api.get(`/posts/${id}`, { params: opts }).then((r) => r.data),
  top: (limit = 10) => api.get('/posts/top', { params: { limit } }).then((r) => r.data),
};

export const AnalyticsAPI = {
  summary: (range = '30d') => api.get('/analytics/summary', { params: { range } }).then((r) => r.data),
  growth: (range = '30d') => api.get('/analytics/growth', { params: { range } }).then((r) => r.data),
  platformBreakdown: (range = '30d') =>
    api.get('/analytics/platform-breakdown', { params: { range } }).then((r) => r.data),
};

export default api;
