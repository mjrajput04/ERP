import React, { useState, useEffect } from 'react';
import pouringService from '../../services/pouringService';
import './Pouring.css';

const PouringList = ({ onEdit }) => {
  const [pourings, setPourings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    fromDate: '',
    toDate: '',
    shift: '',
    operatorName: ''
  });

  // Load pourings on component mount
  useEffect(() => {
    fetchPourings();
  }, []);

  // Fetch pourings with optional filters
  const fetchPourings = async (filterParams = {}) => {
    try {
      setLoading(true);
      const data = await pouringService.getPourings(filterParams);
      setPourings(data);
      setError('');
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch pouring batches');
      setLoading(false);
      console.error(err);
    }
  };

  // Handle filter input changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value
    });
  };

  // Apply filters
  const handleApplyFilters = () => {
    fetchPourings(filters);
  };

  // Clear filters
  const handleClearFilters = () => {
    setFilters({
      fromDate: '',
      toDate: '',
      shift: '',
      operatorName: ''
    });
    fetchPourings();
  };

  // Handle delete pouring
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this pouring batch?')) {
      try {
        await pouringService.deletePouring(id);
        // Refresh the list
        fetchPourings(filters);
        alert('Pouring batch deleted successfully!');
      } catch (err) {
        setError('Failed to delete pouring batch');
        console.error(err);
      }
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  // Format time only for display
  const formatTime = (dateTimeString) => {
    if (!dateTimeString) return '';
    const date = new Date(dateTimeString);
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit', 
      hour12: true
    });
  };

  return (
    <div className="pouring-batch-list">
      <h3>Pouring Batches</h3>
      
      <div className="filters">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="fromDate">From Date</label>
            <input
              type="date"
              id="fromDate"
              name="fromDate"
              value={filters.fromDate}
              onChange={handleFilterChange}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="toDate">To Date</label>
            <input
              type="date"
              id="toDate"
              name="toDate"
              value={filters.toDate}
              onChange={handleFilterChange}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="shift">Shift</label>
            <input
              type="text"
              id="shift"
              name="shift"
              value={filters.shift}
              onChange={handleFilterChange}
              placeholder="Enter shift"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="operatorName">Operator</label>
            <input
              type="text"
              id="operatorName"
              name="operatorName"
              value={filters.operatorName}
              onChange={handleFilterChange}
              placeholder="Enter operator name"
            />
          </div>
          
          <div className="form-actions" style={{ marginTop: 0 }}>
            <button 
              onClick={handleApplyFilters}
              type="button"
            >
              Apply Filters
            </button>
            
            <button 
              onClick={handleClearFilters}
              type="button"
            >
              Clear
            </button>
          </div>
        </div>
      </div>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      {loading ? (
        <div className="loading">Loading pouring batches...</div>
      ) : (
        <div className="batches-table">
          <table>
            <thead>
              <tr>
                <th>Heat Code</th>
                <th>Part ID</th>
                <th>Part Name</th>
                <th>Operator</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>First Box Temp</th>
                <th>Last Box Temp</th>
                <th>Mould Qty</th>
                <th>Poured Qty</th>
                <th>Remark</th>
                <th>Materials</th>
                <th>Temperature Tips</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pourings.map(pouring => (
                <tr key={pouring.id}>
                  <td>{pouring.heatCode}</td>
                  <td>{pouring.partId}</td>
                  <td>{pouring.partName || '-'}</td>
                  <td>{pouring.operatorName}</td>
                  <td>{formatTime(pouring.startPouringTime)}</td>
                  <td>{formatTime(pouring.endPouringTime)}</td>
                  <td>{pouring.firstBoxTemp}°C</td>
                  <td>{pouring.lastBoxTemp}°C</td>
                  <td>{pouring.mouldQty}</td>
                  <td>{pouring.pouredQuantity}</td>
                  <td>{pouring.remark || '-'}</td>
                  <td>
                    <div className="materials-list">
                      {pouring.materials.map((material, index) => (
                        <div key={index} className="material-item">
                          {material.materialName}: {material.quantity.toFixed(3)} {material.unit}
                        </div>
                      ))}
                    </div>
                  </td>
                  <td>
                    <div className="materials-list">
                      {pouring.temperatureTips && pouring.temperatureTips.map((tip, index) => (
                        <div key={index} className="material-item">
                          {tip.materialName}: {tip.quantity.toFixed(3)} {tip.unit}
                        </div>
                      ))}
                      {(!pouring.temperatureTips || pouring.temperatureTips.length === 0) && '-'}
                    </div>
                  </td>
                  <td className="actions">

                    <button 
                      className="delete"
                      onClick={() => handleDelete(pouring.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pourings.length === 0 && (
            <div className="no-data">No pouring batches found. Create your first batch!</div>
          )}
        </div>
      )}
    </div>
  );
};

export default PouringList;