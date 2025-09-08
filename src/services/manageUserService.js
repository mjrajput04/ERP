import api from './api';

export const manageUserService = {
  getAll: () => api.get('/manageusers'),
  getById: (id) => api.get(`/manageusers/${id}`),
  create: (user) => api.post('/manageusers', user),
  update: (id, user) => api.put(`/manageusers/${id}`, user),
  delete: (id) => api.delete(`/manageusers/${id}`),
};