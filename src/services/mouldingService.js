import api from './api';

const mouldingService = {
  // Get all mouldings
  getMouldings: async () => {
    try {
      const response = await api.get('/moulding');
      console.log('Mouldings response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching mouldings:', error);
      throw error;
    }
  },

  // Get a single moulding by ID
  getMoulding: async (id) => {
    try {
      const response = await api.get(`/moulding/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching moulding with ID ${id}:`, error);
      throw error;
    }
  },

  // Create a new moulding
  createMoulding: async (mouldingData) => {
    try {
      // Ensure all required fields are present and properly formatted
      const cleanedData = {
        heatCode: mouldingData.heatCode,
        partId: mouldingData.partId,
        PartName: mouldingData.PartName,
        PoNumber: mouldingData.PoNumber,
        startTime: mouldingData.startTime,
        endTime: mouldingData.endTime,
        mouldCavity: parseInt(mouldingData.mouldCavity),
        quantity: parseInt(mouldingData.quantity),
        usedCore: parseInt(mouldingData.usedCore),
        coreUsages: mouldingData.coreUsages || []
      };
      
      // Log the exact data being sent
      console.log('Creating moulding with data:', JSON.stringify(cleanedData));
      const response = await api.post('/moulding', cleanedData);
      console.log('Create moulding response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error creating moulding:', error);
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
        console.error('Response headers:', error.response.headers);
      }
      throw error;
    }
  },

  // Update an existing moulding
  updateMoulding: async (id, mouldingData) => {
    try {
      // Ensure all required fields are present and properly formatted
      const cleanedData = {
        heatCode: mouldingData.heatCode,
        partId: mouldingData.partId,
        PartName: mouldingData.PartName,
        PoNumber: mouldingData.PoNumber,
        startTime: mouldingData.startTime,
        endTime: mouldingData.endTime,
        mouldCavity: parseInt(mouldingData.mouldCavity),
        quantity: parseInt(mouldingData.quantity),
        usedCore: parseInt(mouldingData.usedCore),
        coreUsages: mouldingData.coreUsages || []
      };
      
      console.log(`Updating moulding ${id} with data:`, JSON.stringify(cleanedData));
      const response = await api.put(`/moulding/${id}`, cleanedData);
      console.log('Update moulding response:', response.data);
      return response.data;
    } catch (error) {
      console.error(`Error updating moulding with ID ${id}:`, error);
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
      }
      throw error;
    }
  },

  // Delete a moulding
  deleteMoulding: async (id) => {
    try {
      const response = await api.delete(`/moulding/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error deleting moulding with ID ${id}:`, error);
      throw error;
    }
  },

  // Get all heat codes
  getHeatCodes: async () => {
    try {
      const response = await api.get('/moulding/heatcodes');
      console.log('Heat codes response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching heat codes:', error);
      throw error;
    }
  },

  // Get product details by part ID
  getProductDetails: async (partId) => {
    try {
      const response = await api.get(`/moulding/product/${partId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching product details for part ID ${partId}:`, error);
      throw error;
    }
  },

  // Add rejection to moulding
  addRejection: async (mouldingId, rejectionData) => {
    try {
      const response = await api.post(`/moulding/${mouldingId}/rejection`, rejectionData);
      return response.data;
    } catch (error) {
      console.error(`Error adding rejection to moulding ${mouldingId}:`, error);
      throw error;
    }
  },

  // Get rejections for a moulding
  getRejections: async (mouldingId) => {
    try {
      const response = await api.get(`/moulding/${mouldingId}/rejections`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching rejections for moulding ${mouldingId}:`, error);
      throw error;
    }
  }
};

export default mouldingService;