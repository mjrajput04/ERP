import api from './api';

export const sandPlantService = {
  // Material operations
  getMaterials: () => api.get('/sandplantmaterial'),
  createMaterial: (material) => api.post('/sandplantmaterial', material),
  updateMaterial: (id, material) => api.put(`/sandplantmaterial/${id}`, material),
  deleteMaterial: (id) => api.delete(`/sandplantmaterial/${id}`),

  // Batch operations
  getBatches: () => api.get('/sandplantbatch'),
  getBatch: (id) => api.get(`/sandplantbatch/${id}`),
  createBatch: (batch) => api.post('/sandplantbatch', batch),
  updateBatch: (id, batch) => api.put(`/sandplantbatch/${id}`, batch),
  deleteBatch: (id) => api.delete(`/sandplantbatch/${id}`)
};