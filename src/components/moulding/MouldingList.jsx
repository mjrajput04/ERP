import React, { useState, useEffect } from 'react';
import mouldingService from '../../services/mouldingService';
import './Moulding.css';

const MouldingList = ({ onEdit }) => {
  const [mouldings, setMouldings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showRejectionsModal, setShowRejectionsModal] = useState(false);
  const [selectedRejections, setSelectedRejections] = useState([]);

  useEffect(() => {
    loadMouldings();
  }, []);

  const loadMouldings = async () => {
    try {
      setLoading(true);
      const data = await mouldingService.getMouldings();
      console.log('Fetched mouldings:', data);
      setMouldings(data || []);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch moulding records');
      setLoading(false);
      console.error('Error fetching mouldings:', err);
    }
  };

  // Handle delete moulding
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this moulding record?')) {
      try {
        await mouldingService.deleteMoulding(id);
        // Refresh the list after deletion
        loadMouldings();
      } catch (err) {
        setError('Failed to delete moulding record');
        console.error(err);
      }
    }
  };

  // Format time for display (12-hour format with AM/PM)
  const formatTime = (timeString) => {
    if (!timeString) return '';
    
    const time = new Date(`2000-01-01T${timeString}`);
    return time.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit', 
      hour12: true 
    });
  };

  // Calculate total rejected quantity
  const getTotalRejectedQty = (rejections) => {
    if (!rejections || rejections.length === 0) return 0;
    return rejections.reduce((total, rejection) => total + rejection.rejectedQuantity, 0);
  };

  // Handle rejected quantity click
  const handleRejectedQtyClick = (rejections) => {
    setSelectedRejections(rejections);
    setShowRejectionsModal(true);
  };

  // Close rejections modal
  const closeRejectionsModal = () => {
    setShowRejectionsModal(false);
    setSelectedRejections([]);
  };

  if (loading) return <div className="loading">Loading moulding batches...</div>;

  return (
    <div className="moulding-list">
      <h3>Moulding Batches</h3>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      {mouldings.length === 0 ? (
        <div className="no-data">No moulding batches found. Create your first batch!</div>
      ) : (
        <div className="batches-table">
          <table>
            <thead>
              <tr>
                <th>Heat Code</th>
                <th>Part ID</th>
                <th>Part Name</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Mould Cavity</th>
                <th>Quantity</th>
                <th>Rejected Qty</th>
                <th>Core Details</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mouldings.map(moulding => (
                <tr key={moulding.id}>
                  <td>{moulding.heatCode}</td>
                  <td>{moulding.partId}</td>
                  <td>{moulding.partName || '-'}</td>
                  <td>{formatTime(moulding.startTime)}</td>
                  <td>{formatTime(moulding.endTime)}</td>
                  <td>{moulding.mouldCavity}</td>
                  <td>{moulding.quantity}</td>
                  <td>
                    {getTotalRejectedQty(moulding.rejections) > 0 ? (
                      <button 
                        className="rejected-qty-btn"
                        onClick={() => handleRejectedQtyClick(moulding.rejections)}
                      >
                        {getTotalRejectedQty(moulding.rejections)}
                      </button>
                    ) : (
                      <span>0</span>
                    )}
                  </td>
                  <td>
                    {moulding.coreUsages && moulding.coreUsages.length > 0 ? (
                      <div className="core-details">
                        {moulding.coreUsages.map((coreUsage, index) => (
                          <div key={index} className="core-item">
                            <span className="core-name">{coreUsage.coreName}</span>
                            <span className="core-quantity">{coreUsage.quantity}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span>Total: {moulding.usedCore}</span>
                    )}
                  </td>
                  <td className="actions">
                    <button 
                      className="edit-btn"
                      onClick={() => onEdit(moulding)}
                    >
                      Edit
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDelete(moulding.id)}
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
      
      {showRejectionsModal && (
        <div className="modal-overlay" onClick={closeRejectionsModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h4>Rejection Details</h4>
              <button className="close-btn" onClick={closeRejectionsModal}>×</button>
            </div>
            <div className="modal-body">
              {selectedRejections.length > 0 ? (
                <div className="rejections-details">
                  {selectedRejections.map((rejection, index) => (
                    <div key={rejection.id || index} className="rejection-detail-item">
                      <div className="rejection-info">
                        <span className="rejection-qty">Quantity: {rejection.rejectedQuantity}</span>
                        <span className="rejection-date">Date: {new Date(rejection.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="rejection-reason">
                        <strong>Reason:</strong> {rejection.reason}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No rejection details available.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MouldingList;