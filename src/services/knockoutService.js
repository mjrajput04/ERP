import axios from 'axios';

const API_URL = 'http://69.62.80.180:5001/api/knockout';

const knockoutService = {
  getKnockouts: async (filters = {}) => {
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
      console.error('Error fetching knockouts:', error);
      throw error;
    }
  },
  
  getKnockout: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching knockout with ID ${id}:`, error);
      throw error;
    }
  },
  
  createKnockout: async (knockoutData) => {
    try {
      // Remove heatCode if it exists
      const { heatCode, ...cleanData } = knockoutData;
      console.log('Sending clean data:', cleanData);
      const response = await axios.post(API_URL, cleanData);
      return response.data;
    } catch (error) {
      console.error('Error creating knockout:', error);
      throw error;
    }
  },
  
  deleteKnockout: async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
    } catch (error) {
      console.error(`Error deleting knockout with ID ${id}:`, error);
      throw error;
    }
  },
  
  getAvailableHeatCodes: async () => {
    try {
      const response = await axios.get(`${API_URL}/heatcodes`);
      return response.data;
    } catch (error) {
      console.error('Error fetching available heat codes:', error);
      throw error;
    }
  }
};

export default knockoutService;