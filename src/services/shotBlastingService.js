import axios from 'axios';

const API_URL = 'http://69.62.80.180:5001/api/shotblasting';

const shotBlastingService = {
  getShotBlastings: async (filters = {}) => {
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
      console.error('Error fetching shot blasting records:', error);
      throw error;
    }
  },
  
  getShotBlasting: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching shot blasting record with ID ${id}:`, error);
      throw error;
    }
  },
  
  createShotBlasting: async (shotBlastingData) => {
    try {
      const response = await axios.post(API_URL, shotBlastingData);
      return response.data;
    } catch (error) {
      console.error('Error creating shot blasting record:', error);
      throw error;
    }
  },
  
  updateShotBlasting: async (id, shotBlastingData) => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, shotBlastingData);
      return response.data;
    } catch (error) {
      console.error(`Error updating shot blasting record with ID ${id}:`, error);
      throw error;
    }
  },
  
  deleteShotBlasting: async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
    } catch (error) {
      console.error(`Error deleting shot blasting record with ID ${id}:`, error);
      throw error;
    }
  },
  
  getKnockoutData: async () => {
    try {
      const response = await axios.get(`${API_URL}/knockoutdata`);
      return response.data;
    } catch (error) {
      console.error('Error fetching knockout data:', error);
      throw error;
    }
  }
};

export default shotBlastingService;