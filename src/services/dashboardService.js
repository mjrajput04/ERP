import api from './api';

export const dashboardService = {
  getStats: async () => {
    try {
      const response = await api.get('/dashboard/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      throw error;
    }
  },

  getRecentOrders: async () => {
    try {
      const response = await api.get('/dashboard/recent-orders');
      return response.data;
    } catch (error) {
      console.error('Error fetching recent orders:', error);
      throw error;
    }
  },

  getLowStockMaterials: async () => {
    try {
      const response = await api.get('/dashboard/low-stock-materials');
      return response.data;
    } catch (error) {
      console.error('Error fetching low stock materials:', error);
      throw error;
    }
  }
};

export default dashboardService;