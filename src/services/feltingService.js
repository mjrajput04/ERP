import axios from 'axios';

const API_URL = 'http://69.62.80.180:5001/api/felting';

const feltingService = {
  getFeltings: async (filters = {}) => {
    try {
      let url = API_URL;
      const params = new URLSearchParams();
      
      if (filters.fromDate) {
        params.append('fromDate', filters.fromDate.toISOString());
      }
      
      if (filters.toDate) {
        params.append('toDate', filters.toDate.toISOString());
      }
      
      if (filters.partId) {
        params.append('partId', filters.partId);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching felting records:', error);
      throw error;
    }
  },
  
  getFelting: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching felting record with ID ${id}:`, error);
      throw error;
    }
  },
  
  createFelting: async (feltingData) => {
    try {
      const response = await axios.post(API_URL, feltingData);
      return response.data;
    } catch (error) {
      console.error('Error creating felting record:', error);
      throw error;
    }
  },
  
  updateFelting: async (id, feltingData) => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, feltingData);
      return response.data;
    } catch (error) {
      console.error(`Error updating felting record with ID ${id}:`, error);
      throw error;
    }
  },
  
  deleteFelting: async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
    } catch (error) {
      console.error(`Error deleting felting record with ID ${id}:`, error);
      throw error;
    }
  },
  

};

export default feltingService;