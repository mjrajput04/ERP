import axios from 'axios';

const API_URL = 'http://69.62.80.180:5001';

// Configure axios defaults
axios.defaults.headers.common['Content-Type'] = 'application/json';
axios.defaults.headers.common['Accept'] = 'application/json';

const purchaseOrderService = {
  // Get all purchase orders with optional search
  getAllPurchaseOrders: async (search = '') => {
    try {
      const response = await axios.get(`${API_URL}/api/purchaseorder${search ? `?search=${search}` : ''}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching purchase orders:', error);
      throw error;
    }
  },

  // Get a purchase order by ID
  getPurchaseOrderById: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/api/purchaseorder/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching purchase order with ID ${id}:`, error);
      throw error;
    }
  },

  // Create a new purchase order
  createPurchaseOrder: async (purchaseOrderData) => {
    try {
      const response = await axios.post(`${API_URL}/api/purchaseorder`, purchaseOrderData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error creating purchase order:', error);
      console.error('Error response:', error.response?.data);
      throw error;
    }
  },

  // Update an existing purchase order
  updatePurchaseOrder: async (id, purchaseOrderData) => {
    try {
      const response = await axios.put(`${API_URL}/api/purchaseorder/${id}`, purchaseOrderData);
      return response.data;
    } catch (error) {
      console.error(`Error updating purchase order with ID ${id}:`, error);
      throw error;
    }
  },

  // Delete a purchase order
  deletePurchaseOrder: async (id) => {
    try {
      await axios.delete(`${API_URL}/api/purchaseorder/${id}`);
      return true;
    } catch (error) {
      console.error(`Error deleting purchase order with ID ${id}:`, error);
      throw error;
    }
  },

  // Get all customers for dropdown
  getAllCustomers: async () => {
    try {
      const response = await axios.get(`${API_URL}/api/customer`);
      return response.data;
    } catch (error) {
      console.error('Error fetching customers:', error);
      throw error;
    }
  },

  // Get all products for dropdown
  getAllProducts: async () => {
    try {
      const response = await axios.get(`${API_URL}/api/product`);
      return response.data;
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  }
};

export default purchaseOrderService;