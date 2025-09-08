import { useState, useEffect } from 'react';
import knockoutService from '../../services/knockoutService';
import './Knockout.css';

const KnockoutMobile = () => {
  const [knockouts, setKnockouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  const [formData, setFormData] = useState({
    heatCode: '',
    partId: '',
    useHarpa: false,
    harpaMouldQty: 0,
    useHpml: false,
    hpmlMouldQty: 0,
    totalCavityCount: 0,
    knockoutTime: new Date().toISOString().slice(0, 16)
  });
  const [availableHeatCodes, setAvailableHeatCodes] = useState([]);
  const [filterDate, setFilterDate] = useState('');

  const fetchKnockouts = async (filters = {}) => {
    try {
      setLoading(true);
      const data = await knockoutService.getKnockouts(filters);
      setKnockouts(data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch knockout records');
      console.error('Error fetching knockouts:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHeatCodes = async () => {
    try {
      const heatCodes = await knockoutService.getAvailableHeatCodes();
      setAvailableHeatCodes(heatCodes);
    } catch (err) {
      console.error('Error fetching heat codes:', err);
      showNotification('Failed to fetch heat codes', 'error');
    }
  };

  useEffect(() => {
    fetchKnockouts();
    fetchHeatCodes();
  }, []);

  useEffect(() => {
    // Calculate total cavity count when machine quantities change
    const calculateTotalCavity = () => {
      const harpaBoxes = formData.useHarpa ? formData.harpaMouldQty : 0;
      const hpmlBoxes = formData.useHpml ? formData.hpmlMouldQty : 0;
      const totalBoxes = harpaBoxes + hpmlBoxes;
      const totalCavities = totalBoxes * 5; // 5 cavities per box
      
      setFormData(prev => ({
        ...prev,
        totalCavityCount: totalCavities
      }));
    };
    
    calculateTotalCavity();
  }, [formData.useHarpa, formData.harpaMouldQty, formData.useHpml, formData.hpmlMouldQty]);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    // Apply search filter
    fetchKnockouts({ heatCode: value });
  };

  const handleDateFilter = (e) => {
    const value = e.target.value;
    setFilterDate(value);
    
    if (value) {
      const date = new Date(value);
      fetchKnockouts({ fromDate: date, toDate: date });
    } else {
      fetchKnockouts();
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else if (type === 'number') {
      setFormData(prev => ({
        ...prev,
        [name]: parseInt(value, 10) || 0
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleHeatCodeChange = (e) => {
    const selectedHeatCode = e.target.value;
    const selectedHeatCodeData = availableHeatCodes.find(hc => hc.heatCode === selectedHeatCode);
    
    if (selectedHeatCodeData) {
      setFormData(prev => ({
        ...prev,
        heatCode: selectedHeatCode,
        partId: selectedHeatCodeData.partId
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        heatCode: selectedHeatCode,
        partId: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.heatCode) {
      showNotification('Heat Code is required', 'error');
      return;
    }
    
    if (!formData.partId) {
      showNotification('Part ID is required', 'error');
      return;
    }
    
    if (!formData.useHarpa && !formData.useHpml) {
      showNotification('At least one machine (HARPA or HPML) must be selected', 'error');
      return;
    }
    
    try {
      await knockoutService.createKnockout(formData);
      showNotification('Knockout record created successfully', 'success');
      setShowForm(false);
      fetchKnockouts();
      
      // Reset form
      setFormData({
        heatCode: '',
        partId: '',
        useHarpa: false,
        harpaMouldQty: 0,
        useHpml: false,
        hpmlMouldQty: 0,
        totalCavityCount: 0,
        knockoutTime: new Date().toISOString().slice(0, 16)
      });
    } catch (err) {
      const errorMessage = err.response?.data || 'Failed to create knockout record';
      showNotification(`Error: ${errorMessage}`, 'error');
      console.error('Error creating knockout:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this knockout record?')) {
      try {
        await knockoutService.deleteKnockout(id);
        showNotification('Knockout record deleted successfully', 'success');
        fetchKnockouts();
      } catch (err) {
        showNotification('Failed to delete knockout record', 'error');
        console.error('Error deleting knockout:', err);
      }
    }
  };

  const showNotification = (message, type) => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: '', type: '' });
    }, 3000);
  };

  const formatDateTime = (dateTimeStr) => {
    const date = new Date(dateTimeStr);
    return date.toLocaleString();
  };

  return (
    <div className="knockout-container mobile">
      <div className="knockout-header">
        <h2>Knockout Module</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Cancel' : 'Add Knockout'}
        </button>
      </div>

      {showForm ? (
        <div className="knockout-form mobile-form">
          <h3>Add Knockout Entry</h3>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="heatCode">Heat Code</label>
              <select
                id="heatCode"
                name="heatCode"
                value={formData.heatCode}
                onChange={handleHeatCodeChange}
                required
              >
                <option value="">Select Heat Code</option>
                {availableHeatCodes.map(hc => (
                  <option key={hc.heatCode} value={hc.heatCode}>
                    {hc.heatCode} - {hc.partName}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="partId">Part ID</label>
              <input
                type="text"
                id="partId"
                name="partId"
                value={formData.partId}
                readOnly
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="knockoutTime">Time</label>
              <input
                type="datetime-local"
                id="knockoutTime"
                name="knockoutTime"
                value={formData.knockoutTime}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="machine-selection">
              <h4>Select Machines</h4>
              
              <div className="machine-option">
                <input
                  type="checkbox"
                  id="useHarpa"
                  name="useHarpa"
                  checked={formData.useHarpa}
                  onChange={handleChange}
                />
                <label htmlFor="useHarpa">HARPA</label>
                
                {formData.useHarpa && (
                  <div className="form-group">
                    <label htmlFor="harpaMouldQty">Mould Qty (Boxes)</label>
                    <input
                      type="number"
                      id="harpaMouldQty"
                      name="harpaMouldQty"
                      value={formData.harpaMouldQty}
                      onChange={handleChange}
                      min="0"
                    />
                  </div>
                )}
              </div>
              
              <div className="machine-option">
                <input
                  type="checkbox"
                  id="useHpml"
                  name="useHpml"
                  checked={formData.useHpml}
                  onChange={handleChange}
                />
                <label htmlFor="useHpml">HPML</label>
                
                {formData.useHpml && (
                  <div className="form-group">
                    <label htmlFor="hpmlMouldQty">Mould Qty (Boxes)</label>
                    <input
                      type="number"
                      id="hpmlMouldQty"
                      name="hpmlMouldQty"
                      value={formData.hpmlMouldQty}
                      onChange={handleChange}
                      min="0"
                    />
                  </div>
                )}
              </div>
            </div>
            
            <div className="form-group">
              <label htmlFor="totalCavityCount">Mould Qty (Total Cavity Count)</label>
              <input
                type="number"
                id="totalCavityCount"
                name="totalCavityCount"
                value={formData.totalCavityCount}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Submit
              </button>
            </div>
          </form>
        </div>
      ) : (
        <>
          <div className="mobile-filters">
            <div className="form-group">
              <label htmlFor="searchTerm">Search by Heat Code</label>
              <input
                type="text"
                id="searchTerm"
                value={searchTerm}
                onChange={handleSearch}
                placeholder="Enter Heat Code"
                className="search-input"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="filterDate">Filter by Date</label>
              <input
                type="date"
                id="filterDate"
                value={filterDate}
                onChange={handleDateFilter}
                className="search-input"
              />
            </div>
          </div>

          {loading ? (
            <div className="loading">Loading knockout records...</div>
          ) : error ? (
            <div className="error">{error}</div>
          ) : knockouts.length === 0 ? (
            <p>No knockout records found.</p>
          ) : (
            <div className="mobile-table-container">
              <table className="knockout-table mobile-table">
                <thead>
                  <tr>
                    <th>Heat Code</th>
                    <th>Part ID</th>
                    <th>Total Cavities</th>
                    <th>Time</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {knockouts.map((knockout) => (
                    <tr key={knockout.id}>
                      <td>{knockout.heatCode}</td>
                      <td>{knockout.partId}</td>
                      <td>{knockout.totalCavityCount}</td>
                      <td>{formatDateTime(knockout.knockoutTime)}</td>
                      <td>
                        <button 
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(knockout.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {notification.show && (
        <div className={`notification ${notification.type}`}>
          <div className="notification-content">{notification.message}</div>
        </div>
      )}
    </div>
  );
};

export default KnockoutMobile;