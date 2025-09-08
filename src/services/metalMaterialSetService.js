import api from './api';

export const metalMaterialSetAPI = {
  getAll: () => api.get('/metalmaterialset'),
  getById: (id) => api.get(`/metalmaterialset/${id}`),
  create: (materialSet) => api.post('/metalmaterialset', materialSet),
  update: (id, materialSet) => api.put(`/metalmaterialset/${id}`, materialSet),
  delete: (id) => api.delete(`/metalmaterialset/${id}`),
};