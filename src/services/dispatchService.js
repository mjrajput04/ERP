import axios from 'axios';

const API_URL = 'http://69.62.80.180:5001/api/dispatch';

const dispatchService = {
  getDispatches: async (filters = {}) => {
    try {
      let url = API_URL;
      const params = new URLSearchParams();
      
      if (filters.fromDate) {
        params.append('fromDate', filters.fromDate.toISOString());
      }
      
      if (filters.toDate) {
        params.append('toDate', filters.toDate.toISOString());
      }
      
      if (filters.poNumber) {
        params.append('poNumber', filters.poNumber);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching dispatch records:', error);
      throw error;
    }
  },
  
  getDispatch: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching dispatch record with ID ${id}:`, error);
      throw error;
    }
  },
  
  createDispatch: async (dispatchData) => {
    try {
      const response = await axios.post(API_URL, dispatchData);
      return response.data;
    } catch (error) {
      console.error('Error creating dispatch record:', error);
      throw error;
    }
  },
  
  updateDispatch: async (id, dispatchData) => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, dispatchData);
      return response.data;
    } catch (error) {
      console.error(`Error updating dispatch record with ID ${id}:`, error);
      throw error;
    }
  },
  
  deleteDispatch: async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
    } catch (error) {
      console.error(`Error deleting dispatch record with ID ${id}:`, error);
      throw error;
    }
  },
  
  getAvailablePOs: async () => {
    try {
      const response = await axios.get(`${API_URL}/valid-po-numbers`);
      return response.data;
    } catch (error) {
      console.error('Error fetching valid PO numbers:', error);
      throw error;
    }
  },
  
  getAvailableParts: async () => {
    try {
      const response = await axios.get(`${API_URL}/availableparts`);
      return response.data;
    } catch (error) {
      console.error('Error fetching available parts:', error);
      throw error;
    }
  },
  
  getPODetails: async (poNumber) => {
    try {
      const response = await axios.get(`${API_URL}/podetails?poNumber=${poNumber}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching PO details:', error);
      throw error;
    }
  },
  
  getAllPONumbers: async () => {
    try {
      const response = await axios.get(`${API_URL}/po-numbers`);
      return response.data;
    } catch (error) {
      console.error('Error fetching all PO numbers:', error);
      throw error;
    }
  }
};

export default dispatchService;