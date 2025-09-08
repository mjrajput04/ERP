import React, { useState, useEffect } from 'react';
import feltingService from '../../services/feltingService';
import './Felting.css';

const FeltingList = ({ onEdit }) => {
  const [feltingRecords, setFeltingRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    fromDate: '',
    toDate: '',
    partId: ''
  });
  const [uniquePartIds, setUniquePartIds] = useState([]);
  const [expandedRows, setExpandedRows] = useState({});

  const fetchFeltingRecords = async () => {
    try {
      setLoading(true);
      
      // Prepare filter parameters
      const filterParams = {};
      if (filters.fromDate) filterParams.fromDate = new Date(filters.fromDate);
      if (filters.toDate) filterParams.toDate = new Date(filters.toDate);
      if (filters.partId) filterParams.partId = filters.partId;
      
      const records = await feltingService.getFeltings(filterParams);
      setFeltingRecords(records);
      
      // Extract unique part IDs for filter dropdown
      const partIds = [...new Set(records.map(record => record.partId))];
      setUniquePartIds(partIds);
      
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch Felting records');
      setLoading(false);
      console.error('Error fetching Felting records:', err);
    }
  };

  useEffect(() => {
    fetchFeltingRecords();
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleApplyFilters = (e) => {
    e.preventDefault();
    fetchFeltingRecords();
  };

  const handleClearFilters = () => {
    setFilters({
      fromDate: '',
      toDate: '',
      partId: ''
    });
    // Fetch records without filters
    fetchFeltingRecords();
  };

  const handleEdit = (record) => {
    onEdit(record);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this Felting record?')) {
      try {
        await feltingService.deleteFelting(id);
        alert('Felting record deleted successfully!');
        // Refresh the list
        fetchFeltingRecords();
      } catch (err) {
        alert('Failed to delete Felting record');
        console.error('Error deleting Felting record:', err);
      }
    }
  };

  const toggleRowExpansion = (id) => {
    setExpandedRows(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB'); // dd/mm/yyyy format
  };

  // Get rejection summary
  const getRejectionSummary = (rejections) => {
    if (!rejections || rejections.length === 0) {
      return 'None';
    }
    
    const totalQty = rejections.reduce((sum, r) => sum + r.rejectionQty, 0);
    return `${totalQty} pcs (${rejections.length} ${rejections.length === 1 ? 'reason' : 'reasons'})`;
  };

  if (loading) {
    return <div className="loading">Loading Felting records...</div>;
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div className="felting-list">
      <h3>Felting Records List</h3>
      
      <div className="filters">
        <form onSubmit={handleApplyFilters}>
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
              <label htmlFor="partId">Part ID</label>
              <select
                id="partId"
                name="partId"
                value={filters.partId}
                onChange={handleFilterChange}
              >
                <option value="">All Part IDs</option>
                {uniquePartIds.map(partId => (
                  <option key={partId} value={partId}>{partId}</option>
                ))}
              </select>
            </div>
            
            <div className="form-actions">
              <button type="submit" className="submit-btn">Apply Filters</button>
              <button type="button" onClick={handleClearFilters} className="submit-btn" style={{ marginLeft: '10px', backgroundColor: '#6c757d' }}>Clear</button>
            </div>
          </div>
        </form>
      </div>
      
      {feltingRecords.length === 0 ? (
        <div className="no-records">No Felting records found</div>
      ) : (
        <table className="felting-table">
          <thead>
            <tr>
              <th>Part ID</th>
              <th>Date</th>
              <th>Shift</th>
              <th>Operator Name</th>
              <th>Input Qty</th>
              <th>Output Qty</th>
              <th>Hours</th>
              <th>Status</th>
              <th>Rejections</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {feltingRecords.map(record => (
              <React.Fragment key={record.id}>
                <tr className={record.rejections.length > 0 ? "expandable-row" : ""}>
                  <td>{record.partId}</td>
                  <td>{formatDate(record.date)}</td>
                  <td>{record.shift}</td>
                  <td>{record.operatorName}</td>
                  <td>{record.inputQty}</td>
                  <td>{record.outputQty}</td>
                  <td>{record.hours}</td>
                  <td>{record.status}</td>
                  <td 
                    className="rejection-summary"
                    onClick={() => record.rejections.length > 0 && toggleRowExpansion(record.id)}
                  >
                    {getRejectionSummary(record.rejections)}
                  </td>
                  <td className="action-buttons">
                    <button 
                      className="edit-btn"
                      onClick={() => handleEdit(record)}
                    >
                      Edit
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDelete(record.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
                {expandedRows[record.id] && record.rejections.length > 0 && (
                  <tr>
                    <td colSpan="10" className="expanded-content">
                      <h4>Rejection Details:</h4>
                      <ul>
                        {record.rejections.map((rejection, index) => (
                          <li key={index}>
                            {rejection.rejectionQty} pcs - {rejection.rejectionReason}
                          </li>
                        ))}
                      </ul>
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

export default FeltingList;