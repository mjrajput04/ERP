import React, { useState, useEffect, useContext } from 'react';
import knockoutService from '../../services/knockoutService';
import './Knockout.css';

const KnockoutList = () => {
  const [knockouts, setKnockouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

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

  useEffect(() => {
    fetchKnockouts();
  }, []);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    // Apply search filter
    fetchKnockouts({ partId: value });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this knockout record?')) {
      try {
        setLoading(true);
        await knockoutService.deleteKnockout(id);
        alert('Knockout record deleted successfully!');
        fetchKnockouts();
      } catch (err) {
        let errorMessage = 'Failed to delete knockout record';
        
        // Try to extract a more specific error message from the response
        if (err.response && err.response.data) {
          if (typeof err.response.data === 'string') {
            errorMessage = err.response.data;
          } else if (err.response.data.message) {
            errorMessage = err.response.data.message;
          }
        }
        
        alert(errorMessage);
        console.error('Error deleting knockout:', err);
      } finally {
        setLoading(false);
      }
    }
  };

  const formatDateTime = (dateTimeStr) => {
    const date = new Date(dateTimeStr);
    return date.toLocaleString();
  };

  if (loading) {
    return <div className="loading">Loading knockout records...</div>;
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div className="knockout-list">
      <div className="search-container">
        <input
          type="text"
          placeholder="Search by Part ID..."
          value={searchTerm}
          onChange={handleSearch}
          className="search-input"
        />
      </div>
      
      {knockouts.length === 0 ? (
        <p className="no-data">No knockout records found.</p>
      ) : (
        <div className="batches-table">
          <table className="knockout-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Part ID</th>
                <th>HARPA Mould Qty</th>
                <th>HPML Mould Qty</th>
                <th>Casting Quantity</th>
                <th>Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {knockouts.map((knockout, index) => (
                <tr key={knockout.id}>
                  <td>{index + 1}</td>
                  <td>{knockout.partId}</td>
                  <td>{knockout.useHarpa ? knockout.harpaMouldQty : 'N/A'}</td>
                  <td>{knockout.useHpml ? knockout.hpmlMouldQty : 'N/A'}</td>
                  <td>{knockout.totalCavityCount}</td>
                  <td>{formatDateTime(knockout.knockoutTime)}</td>
                  <td className="actions">
                    <button 
                      className="delete-btn"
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
    </div>
  );
};

export default KnockoutList;