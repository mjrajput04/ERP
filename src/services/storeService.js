import api from './api';

export const meltingStoreAPI = {
  getAll: (search = '') => api.get(`/meltingstore${search ? `?search=${search}` : ''}`),
  getById: (id) => api.get(`/meltingstore/${id}`),
  create: (item) => api.post('/meltingstore', item),
  update: (id, item) => api.put(`/meltingstore/${id}`, item),
  delete: (id) => api.delete(`/meltingstore/${id}`),
};

export const pouringStoreAPI = {
  getAll: (search = '') => api.get(`/pouringstore${search ? `?search=${search}` : ''}`),
  getById: (id) => api.get(`/pouringstore/${id}`),
  create: (item) => api.post('/pouringstore', item),
  update: (id, item) => api.put(`/pouringstore/${id}`, item),
  delete: (id) => api.delete(`/pouringstore/${id}`),
};

export const tappingTipAPI = {
  getAll: (search = '') => api.get(`/tappingtip${search ? `?search=${search}` : ''}`),
  getById: (id) => api.get(`/tappingtip/${id}`),
  create: (item) => api.post('/tappingtip', item),
  update: (id, item) => api.put(`/tappingtip/${id}`, item),
  delete: (id) => api.delete(`/tappingtip/${id}`),
};