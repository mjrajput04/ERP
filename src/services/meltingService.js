import api from './api';

// Helper function to log API calls
const logApiCall = (name, url, method = 'GET') => {
  console.log(`API Call: ${name} - ${method} ${url}`);
  return (response) => {
    console.log(`API Response: ${name}`, response);
    return response;
  };
};

const meltingService = {
  // Batch operations
  getBatches: () => api.get('/meltingbatch').then(logApiCall('getBatches', '/meltingbatch')),
  getBatch: (id) => api.get(`/meltingbatch/${id}`).then(logApiCall('getBatch', `/meltingbatch/${id}`)),
  createBatch: (batch) => api.post('/meltingbatch', batch)
    .then(logApiCall('createBatch', '/meltingbatch', 'POST'))
    .catch(error => {
      console.error('Create batch error:', error.response);
      throw error;
    }),
  updateBatch: (id, batch) => api.put(`/meltingbatch/${id}`, batch)
    .then(logApiCall('updateBatch', `/meltingbatch/${id}`, 'PUT'))
    .catch(error => {
      console.error('Update batch error:', error.response);
      throw error;
    }),
  deleteBatch: (id) => api.delete(`/meltingbatch/${id}`).then(logApiCall('deleteBatch', `/meltingbatch/${id}`, 'DELETE')),
  
  // Get parts by date
  getPartsByDate: (date) => {
    // Format date to ensure consistency (yyyy-MM-dd)
    console.log(`Requesting parts for date: ${date}`);
    // Ensure the date is properly formatted
    const formattedDate = date.includes('T') ? date.split('T')[0] : date;
    return api.get(`/meltingbatch/parts-by-date?date=${formattedDate}`)
      .then(logApiCall('getPartsByDate', `/meltingbatch/parts-by-date?date=${formattedDate}`));
  },
  
  // Get all parts (debug endpoint)
  getAllParts: () => api.get('/meltingbatch/debug/all-parts')
    .then(logApiCall('getAllParts', '/meltingbatch/debug/all-parts')),
  
  // Get metals from store
  getMetals: () => api.get('/meltingstore').then(logApiCall('getMetals', '/meltingstore')),
  
  // Get tapping tips from store
  getTappingTips: () => api.get('/tappingtip').then(logApiCall('getTappingTips', '/tappingtip')),
  
  // Get melting batch by heat code
  getBatchByHeatCode: (heatCode) => {
    return api.get(`/meltingbatch`)
      .then(response => {
        const batch = response.data.find(b => b.heatCode === heatCode);
        if (!batch) {
          console.warn(`No melting batch found with heat code: ${heatCode}`);
          return { heatCode: heatCode, selectedMetals: [] };
        }
        return batch;
      })
      .then(logApiCall('getBatchByHeatCode', `/meltingbatch (filtered for ${heatCode})`));
  }
};

export default meltingService;