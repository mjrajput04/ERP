import api from './api';

const pouringService = {
  // Get all pourings with optional filters
  getPourings: async (filters = {}) => {
    try {
      let queryParams = new URLSearchParams();
      
      if (filters.fromDate) {
        queryParams.append('fromDate', filters.fromDate);
      }
      
      if (filters.toDate) {
        queryParams.append('toDate', filters.toDate);
      }
      
      if (filters.shift) {
        queryParams.append('shift', filters.shift);
      }
      
      if (filters.operatorName) {
        queryParams.append('operatorName', filters.operatorName);
      }
      
      const queryString = queryParams.toString();
      const url = `/pouring${queryString ? `?${queryString}` : ''}`;
      
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching pourings:', error);
      throw error;
    }
  },

  // Get a single pouring by ID
  getPouring: async (id) => {
    try {
      const response = await api.get(`/pouring/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching pouring with ID ${id}:`, error);
      throw error;
    }
  },

  // Create a new pouring
  createPouring: async (pouringData) => {
    try {
      const response = await api.post('/pouring', pouringData);
      return response.data;
    } catch (error) {
      console.error('Error creating pouring:', error);
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
      }
      throw error;
    }
  },

  // Update an existing pouring
  updatePouring: async (id, pouringData) => {
    try {
      const response = await api.put(`/pouring/${id}`, pouringData);
      return response.data;
    } catch (error) {
      console.error(`Error updating pouring with ID ${id}:`, error);
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
      }
      throw error;
    }
  },

  // Delete a pouring
  deletePouring: async (id) => {
    try {
      const response = await api.delete(`/pouring/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error deleting pouring with ID ${id}:`, error);
      throw error;
    }
  },

  // Get available heat codes for pouring
  getAvailableHeatCodes: async () => {
    try {
      const response = await api.get('/pouring/heatcodes');
      return response.data;
    } catch (error) {
      console.error('Error fetching available heat codes:', error);
      throw error;
    }
  },
  
  // Get pouring store items
  getPouringStoreItems: async () => {
    try {
      const response = await api.get('/pouringstore');
      return response.data;
    } catch (error) {
      console.error('Error fetching pouring store items:', error);
      throw error;
    }
  },

  // Get temperature tip materials
  getTemperatureTipMaterials: async () => {
    try {
      const response = await api.get('/pouring/temperature-tip-materials');
      return response.data;
    } catch (error) {
      console.error('Error fetching temperature tip materials:', error);
      throw error;
    }
  }
};

export default pouringService;