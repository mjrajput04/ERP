import axios from 'axios';

const API_BASE_URL = 'http://69.62.80.180:5001/api';

export const coreShopService = {
  // Core Materials
  getCoreMaterials: () => axios.get(`${API_BASE_URL}/CoreMaterial`),
  createCoreMaterial: (data) => {
    console.log('Creating material:', data);
    return axios.post(`${API_BASE_URL}/CoreMaterial`, data);
  },
  updateCoreMaterial: (id, data) => axios.put(`${API_BASE_URL}/CoreMaterial/${id}`, data),
  deleteCoreMaterial: (id) => axios.delete(`${API_BASE_URL}/CoreMaterial/${id}`),

  // Core Components
  getCoreComponents: () => axios.get(`${API_BASE_URL}/CoreComponent`),
  createCoreComponent: (data) => axios.post(`${API_BASE_URL}/CoreComponent`, data),
  deleteCoreComponent: (id) => {
    const url = `${API_BASE_URL}/CoreComponent/${id}`;
    console.log('Delete URL:', url);
    return axios.delete(url);
  },

  // Made Cores
  getMadeCores: () => axios.get(`${API_BASE_URL}/MadeCore`)
};