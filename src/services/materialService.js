import api from './api';

export const materialService = {
  getAll: (search = '', usedFor = '') => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (usedFor) params.append('usedFor', usedFor);
    return api.get(`/materials${params.toString() ? `?${params.toString()}` : ''}`);
  },
  getById: (id) => api.get(`/materials/${id}`),
  create: (material) => api.post('/materials', material),
  update: (id, material) => api.put(`/materials/${id}`, material),
  delete: (id) => api.delete(`/materials/${id}`),
};