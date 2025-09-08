import axios from 'axios';

const API_URL = 'http://69.62.80.180:5001';

const productionPlanService = {
  // Get all production plans with optional search
  getAllProductionPlans: async (search = '') => {
    try {
      const response = await axios.get(`${API_URL}/api/productionplan${search ? `?search=${search}` : ''}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching production plans:', error);
      throw error;
    }
  },

  // Get a production plan by ID
  getProductionPlanById: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/api/productionplan/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching production plan with ID ${id}:`, error);
      throw error;
    }
  },

  // Generate production plans from purchase orders
  generateProductionPlans: async () => {
    try {
      const response = await axios.post(`${API_URL}/api/productionplan/generate`);
      return response.data;
    } catch (error) {
      console.error('Error generating production plans:', error);
      throw error;
    }
  },

  // Update a production plan
  updateProductionPlan: async (id, planData) => {
    try {
      const response = await axios.put(`${API_URL}/api/productionplan/${id}`, planData);
      return response.data;
    } catch (error) {
      console.error(`Error updating production plan with ID ${id}:`, error);
      throw error;
    }
  },

  // Delete a production plan
  deleteProductionPlan: async (id) => {
    try {
      await axios.delete(`${API_URL}/api/productionplan/${id}`);
      return true;
    } catch (error) {
      console.error(`Error deleting production plan with ID ${id}:`, error);
      throw error;
    }
  },

  // Set production plan sequence
  setProductionPlanSequence: async (planIds) => {
    try {
      const response = await axios.post(`${API_URL}/api/productionplan/sequence`, planIds);
      return response.data;
    } catch (error) {
      console.error('Error setting production plan sequence:', error);
      throw error;
    }
  }
};

export default productionPlanService;