// src/services/api.js
// Serviço de API centralizado com axios

import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor: adicionar token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor: tratar erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

// ── Endpoints ─────────────────────────────────────────────

// Configurações
export const configApi = {
  get: () => api.get('/configuracoes').then(r => r.data),
  update: (data) => api.put('/configuracoes', data).then(r => r.data),
};

// Categorias
export const categoriasApi = {
  list: () => api.get('/categorias').then(r => r.data),
  create: (data) => api.post('/categorias', data).then(r => r.data),
  update: (id, data) => api.put(`/categorias/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/categorias/${id}`),
};

// Produtos
export const produtosApi = {
  list: (params) => api.get('/produtos', { params }).then(r => r.data),
  get: (id) => api.get(`/produtos/${id}`).then(r => r.data),
  create: (data) => api.post('/produtos', data).then(r => r.data),
  update: (id, data) => api.put(`/produtos/${id}`, data).then(r => r.data),
  toggleDisponivel: (id, disponivel) => api.patch(`/produtos/${id}/disponivel`, { disponivel }),
  delete: (id) => api.delete(`/produtos/${id}`),
};

// Adicionais
export const adicionaisApi = {
  list: () => api.get('/adicionais').then(r => r.data),
  create: (data) => api.post('/adicionais', data).then(r => r.data),
  update: (id, data) => api.put(`/adicionais/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/adicionais/${id}`),
};

// Pedidos
export const pedidosApi = {
  criar: (data) => api.post('/pedidos', data).then(r => r.data),
  status: (id) => api.get(`/pedidos/${id}/status`).then(r => r.data),
  list: (params) => api.get('/pedidos', { params }).then(r => r.data),
  get: (id) => api.get(`/pedidos/${id}`).then(r => r.data),
  atualizarStatus: (id, status, mensagem) => api.patch(`/pedidos/${id}/status`, { status, mensagem }).then(r => r.data),
};

// Cupons
export const cuponsApi = {
  validar: (codigo, subtotal) => api.post('/cupons/validar', { codigo, subtotal }).then(r => r.data),
  list: () => api.get('/cupons').then(r => r.data),
  create: (data) => api.post('/cupons', data).then(r => r.data),
  update: (id, data) => api.put(`/cupons/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/cupons/${id}`),
};

// Auth
export const authApi = {
  login: (email, senha) => api.post('/auth/login', { email, senha }).then(r => r.data),
  me: () => api.get('/auth/me').then(r => r.data),
};

// Dashboard
export const dashboardApi = {
  get: () => api.get('/dashboard').then(r => r.data),
};

// Upload
export const uploadApi = {
  imagem: (file) => {
    const form = new FormData();
    form.append('imagem', file);
    return api.post('/uploads/imagem', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data);
  },
};

export default api;
