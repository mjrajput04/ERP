import axios from 'axios';

// Use the specified server address
const API_BASE_URL = 'http://69.62.80.180:5001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const customerAPI = {
  getAll: (search = '') => api.get(`/customer${search ? `?search=${search}` : ''}`),
  getById: (id) => api.get(`/customer/${id}`),
  create: (customer) => api.post('/customer', customer),
  update: (id, customer) => api.put(`/customer/${id}`, customer),
  delete: (id) => api.delete(`/customer/${id}`),
};

export default api;