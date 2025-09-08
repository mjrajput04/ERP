import api from './api';

export const sandMaterialSetAPI = {
  getAll: () => api.get('/sandmaterialset'),
  getById: (id) => api.get(`/sandmaterialset/${id}`),
  create: (materialSet) => api.post('/sandmaterialset', materialSet),
  update: (id, materialSet) => api.put(`/sandmaterialset/${id}`, materialSet),
  delete: (id) => api.delete(`/sandmaterialset/${id}`),
};