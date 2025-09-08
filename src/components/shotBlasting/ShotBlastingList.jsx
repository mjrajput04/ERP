import React, { useState, useEffect } from 'react';
import shotBlastingService from '../../services/shotBlastingService';
import './ShotBlasting.css';

const ShotBlastingList = ({ onEdit }) => {
  const [shotBlastingRecords, setShotBlastingRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    fromDate: '',
    toDate: '',
    partId: ''
  });
  const [uniquePartIds, setUniquePartIds] = useState([]);

  const fetchShotBlastingRecords = async () => {
    try {
      setLoading(true);
      
      // Prepare filter parameters
      const filterParams = {};
      if (filters.fromDate) filterParams.fromDate = new Date(filters.fromDate);
      if (filters.toDate) filterParams.toDate = new Date(filters.toDate);
      if (filters.partId) filterParams.partId = filters.partId;
      
      const records = await shotBlastingService.getShotBlastings(filterParams);
      setShotBlastingRecords(records);
      
      // Extract unique part IDs for filter dropdown
      const partIds = [...new Set(records.map(record => record.partId))];
      setUniquePartIds(partIds);
      
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch Shot Blasting records');
      setLoading(false);
      console.error('Error fetching Shot Blasting records:', err);
    }
  };

  useEffect(() => {
    fetchShotBlastingRecords();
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
    fetchShotBlastingRecords();
  };

  const handleClearFilters = () => {
    setFilters({
      fromDate: '',
      toDate: '',
      partId: ''
    });
    // Fetch records without filters
    fetchShotBlastingRecords();
  };

  const handleEdit = (record) => {
    onEdit(record);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this Shot Blasting record?')) {
      try {
        await shotBlastingService.deleteShotBlasting(id);
        alert('Shot Blasting record deleted successfully!');
        // Refresh the list
        fetchShotBlastingRecords();
      } catch (err) {
        alert('Failed to delete Shot Blasting record');
        console.error('Error deleting Shot Blasting record:', err);
      }
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB'); // dd/mm/yyyy format
  };

  // Format time for display
  const formatTime = (dateTimeString) => {
    if (!dateTimeString) return '';
    const date = new Date(dateTimeString);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    const displayMinutes = minutes.toString().padStart(2, '0');
    return `${displayHour}:${displayMinutes} ${ampm}`;
  };

  // Format duration time for display
  const formatDuration = (duration, durationString) => {
    // If we have a duration string, use it directly
    if (durationString) return durationString;
    
    // Fallback to formatting the TimeSpan object
    if (!duration) return '00:00';
    const hours = duration.hours || Math.floor(duration.totalHours || 0);
    const minutes = duration.minutes || 0;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return <div className="loading">Loading Shot Blasting records...</div>;
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div className="shot-blasting-list">
      <h3>Shot Blasting Records</h3>
      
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
                <option value="">All Parts</option>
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
      
      {shotBlastingRecords.length === 0 ? (
        <div className="no-records">No Shot Blasting records found</div>
      ) : (
        <table className="shot-blasting-table">
          <thead>
            <tr>
              <th>Part ID</th>
              <th>Part Name</th>
              <th>Date</th>
              <th>Time</th>
              <th>Operator Name</th>
              <th>PCS/NOS</th>
              <th>Duration Time</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {shotBlastingRecords.map(record => (
              <tr key={record.id}>
                <td>{record.partId}</td>
                <td>{record.partName}</td>
                <td>{formatDate(record.date)}</td>
                <td>{formatTime(record.time)}</td>
                <td>{record.operatorName}</td>
                <td>{record.pcsNos}</td>
                <td>{formatDuration(record.durationTime, record.durationTimeString)}</td>
                <td className="action-buttons">

                  <button 
                    className="delete-btn"
                    onClick={() => handleDelete(record.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ShotBlastingList;