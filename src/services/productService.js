import axios from 'axios';

// Set the base URL for API requests
axios.defaults.baseURL = 'http://69.62.80.180:5001';

const productService = {
  // Get all products with optional search
  getAllProducts: async (search = '') => {
    try {
      const response = await axios.get(`/api/product${search ? `?search=${search}` : ''}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  },

  // Get a product by ID
  getProductById: async (id) => {
    try {
      const response = await axios.get(`/api/product/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching product with ID ${id}:`, error);
      throw error;
    }
  },

  // Create a new product
  createProduct: async (productData) => {
    try {
      const response = await axios.post('/api/product', productData);
      return response.data;
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  },

  // Update an existing product
  updateProduct: async (id, productData) => {
    try {
      const response = await axios.put(`/api/product/${id}`, productData);
      return response.data;
    } catch (error) {
      console.error(`Error updating product with ID ${id}:`, error);
      throw error;
    }
  },

  // Delete a product
  deleteProduct: async (id) => {
    try {
      await axios.delete(`/api/product/${id}`);
      return true;
    } catch (error) {
      console.error(`Error deleting product with ID ${id}:`, error);
      throw error;
    }
  },
  
  // Get all core names
  getAllCoreNames: async () => {
    try {
      const response = await axios.get('/api/product/cores');
      return response.data;
    } catch (error) {
      console.error('Error fetching core names:', error);
      throw error;
    }
  },
  
  // Add a core to a product
  addProductCore: async (productId, coreData) => {
    try {
      const response = await axios.post(`/api/product/${productId}/cores`, coreData);
      return response.data;
    } catch (error) {
      console.error(`Error adding core to product ${productId}:`, error);
      throw error;
    }
  },
  
  // Delete a product core
  deleteProductCore: async (coreId) => {
    try {
      await axios.delete(`/api/product/cores/${coreId}`);
      return true;
    } catch (error) {
      console.error(`Error deleting product core ${coreId}:`, error);
      throw error;
    }
  },
  
  // Set production plan sequence
  setProductionSequence: async (sequenceData) => {
    try {
      const response = await axios.put('/api/parts/sequence', sequenceData);
      return response.data;
    } catch (error) {
      console.error('Error setting production sequence:', error);
      throw error;
    }
  }
};

export default productService;