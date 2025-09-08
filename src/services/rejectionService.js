import axios from 'axios';

const API_URL = 'http://69.62.80.180:5001/api/rejection';

const rejectionService = {
  getRejections: async (filters = {}) => {
    try {
      let url = API_URL;
      const params = new URLSearchParams();
      
      if (filters.partId) {
        params.append('partId', filters.partId);
      }
      
      if (filters.heatCode) {
        params.append('heatCode', filters.heatCode);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching rejection records:', error);
      throw error;
    }
  },
  
  getRejection: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching rejection record with ID ${id}:`, error);
      throw error;
    }
  },
  
  createRejection: async (rejectionData) => {
    try {
      console.log('Sending rejection data to API:', rejectionData);
      const response = await axios.post(API_URL, rejectionData);
      console.log('API response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error creating rejection record:', error);
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
      }
      throw error;
    }
  },
  
  updateRejection: async (id, rejectionData) => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, rejectionData);
      return response.data;
    } catch (error) {
      console.error(`Error updating rejection record with ID ${id}:`, error);
      throw error;
    }
  },
  
  deleteRejection: async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
    } catch (error) {
      console.error(`Error deleting rejection record with ID ${id}:`, error);
      throw error;
    }
  },
  
  getAllProcessParts: async () => {
    try {
      const response = await axios.get(`${API_URL}/parts`);
      return response.data;
    } catch (error) {
      console.error('Error fetching process parts data:', error);
      throw error;
    }
  }
};

export default rejectionService;