import React, { useState, useEffect } from 'react';
import rejectionService from '../../services/rejectionService';
import './Rejection.css';

const RejectionList = ({ onEditRejection, refreshTrigger }) => {
  const [rejections, setRejections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedRows, setExpandedRows] = useState({});
  const [filters, setFilters] = useState({
    partId: '',
    heatCode: ''
  });

  useEffect(() => {
    fetchRejections();
  }, [refreshTrigger]);

  const fetchRejections = async () => {
    try {
      setLoading(true);
      const data = await rejectionService.getRejections(filters);
      setRejections(data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch rejection records');
      setLoading(false);
      console.error('Error fetching rejection records:', err);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchRejections();
  };

  const handleDeleteRejection = async (id) => {
    if (window.confirm('Are you sure you want to delete this rejection record?')) {
      try {
        await rejectionService.deleteRejection(id);
        alert('Rejection record deleted successfully!');
        fetchRejections();
      } catch (err) {
        alert('Failed to delete rejection record');
        console.error('Error deleting rejection record:', err);
      }
    }
  };

  const toggleRowExpansion = (id) => {
    setExpandedRows(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  if (loading && rejections.length === 0) {
    return <div className="loading">Loading rejection records...</div>;
  }

  return (
    <div className="rejection-list">
      <h3>Rejection Records</h3>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <div className="filters">
        <form onSubmit={handleFilterSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="partId">Filter by Part ID</label>
              <input
                type="text"
                id="partId"
                name="partId"
                value={filters.partId}
                onChange={handleFilterChange}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="heatCode">Filter by Heat Code</label>
              <input
                type="text"
                id="heatCode"
                name="heatCode"
                value={filters.heatCode}
                onChange={handleFilterChange}
              />
            </div>
            
            <div className="form-group" style={{ alignSelf: 'flex-end' }}>
              <button type="submit" className="submit-btn">Apply Filters</button>
            </div>
          </div>
        </form>
      </div>
      
      {rejections.length === 0 ? (
        <p>No rejection records found.</p>
      ) : (
        <table className="rejection-table">
          <thead>
            <tr>
              <th>Part ID</th>
              <th>Heat Code</th>
              <th>Total Qty</th>
              <th>Rejection Details</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rejections.map(rejection => (
              <React.Fragment key={rejection.id}>
                <tr>
                  <td>{rejection.partId}</td>
                  <td>{rejection.heatCode}</td>
                  <td>{rejection.totalQty}</td>
                  <td 
                    className="rejection-details-cell"
                    onClick={() => toggleRowExpansion(rejection.id)}
                  >
                    {expandedRows[rejection.id] ? 'Hide Details' : 'Show Details'}
                  </td>
                  <td>{new Date(rejection.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="actions">
                      <button
                        className="edit-btn"
                        onClick={() => onEditRejection(rejection)}
                      >
                        Edit
                      </button>
                      <button
                        className="delete-btn"
                        onClick={() => handleDeleteRejection(rejection.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
                {expandedRows[rejection.id] && (
                  <tr>
                    <td colSpan="6">
                      <div className="rejection-details-expanded">
                        {rejection.details.map((detail, index) => (
                          <div key={index} className="rejection-details-item">
                            <strong>Cavity Number:</strong> {detail.cavityNumber} | 
                            <strong> Reason:</strong> {detail.reason}
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default RejectionList;