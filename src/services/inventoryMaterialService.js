import api from './api';

export const inventoryMaterialService = {
  getAll: () => api.get('/inventorymaterials'),
  getById: (id) => api.get(`/inventorymaterials/${id}`),
  create: (material) => api.post('/inventorymaterials', material),
  update: (id, material) => api.put(`/inventorymaterials/${id}`, material),
  delete: (id) => api.delete(`/inventorymaterials/${id}`),
};