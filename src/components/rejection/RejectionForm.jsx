import React, { useState, useEffect } from 'react';
import rejectionService from '../../services/rejectionService';
import './Rejection.css';

const RejectionForm = ({ onRejectionAdded, editingRecord, onCancelEdit }) => {
  const [formData, setFormData] = useState({
    partId: '',
    heatCode: '',
    totalQty: 0,
    details: [] // This will be populated based on totalQty
  });
  
  const [processParts, setProcessParts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProcessParts = async () => {
      try {
        setLoading(true);
        const data = await rejectionService.getAllProcessParts();
        setProcessParts(data);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch process parts data');
        setLoading(false);
        console.error('Error fetching process parts data:', err);
      }
    };

    fetchProcessParts();
  }, []);

  // If editing an existing record, populate the form
  useEffect(() => {
    if (editingRecord) {
      // Get heat codes for the part ID being edited
      const heatCodes = getHeatCodesForPartId(editingRecord.partId);
      setAvailableHeatCodes(heatCodes);
      
      setFormData({
        partId: editingRecord.partId,
        heatCode: editingRecord.heatCode,
        totalQty: editingRecord.totalQty,
        details: editingRecord.details.map(d => ({
          cavityNumber: d.cavityNumber,
          reason: d.reason
        }))
      });
    }
  }, [editingRecord]);

  // Get all available heat codes for a specific part ID
  const getHeatCodesForPartId = (partId) => {
    return processParts
      .filter(item => item.partId === partId)
      .map(item => item.heatCode);
  };

  // State for available heat codes
  const [availableHeatCodes, setAvailableHeatCodes] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'partId') {
      // Find all heat codes for the selected part ID
      const heatCodes = getHeatCodesForPartId(value);
      setAvailableHeatCodes(heatCodes);
      
      setFormData(prev => ({
        ...prev,
        partId: value,
        heatCode: heatCodes.length > 0 ? '' : '' // Reset heat code when part changes
      }));
    } else if (name === 'heatCode') {
      setFormData(prev => ({
        ...prev,
        heatCode: value
      }));
    } else if (name === 'totalQty') {
      const qty = value === '' ? '' : parseInt(value, 10);
      
      if (qty === '' || qty >= 0) {
        // Update the total quantity
        const newFormData = {
          ...formData,
          totalQty: qty
        };
        
        // Always recreate the details array based on the new quantity
        if (qty !== '') {
          newFormData.details = Array(qty).fill().map((_, index) => {
            // Preserve existing values if available
            if (index < formData.details.length) {
              return formData.details[index];
            }
            // Otherwise create new empty details
            return {
              cavityNumber: '',
              reason: ''
            };
          });
        } else {
          newFormData.details = [];
        }
        
        setFormData(newFormData);
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleDetailChange = (index, field, value) => {
    const updatedDetails = [...formData.details];
    // Keep field names consistent in the form state
    const mappedField = field === 'cavityNumber' ? 'cavityNumber' : 'reason';
    
    updatedDetails[index] = {
      ...updatedDetails[index],
      [mappedField]: value
    };
    
    setFormData(prev => ({
      ...prev,
      details: updatedDetails
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Validate form
    if (!formData.partId) {
      setError('Part ID is required');
      setLoading(false);
      return;
    }
    
    if (!formData.heatCode) {
      setError('Please select a Heat Code');
      setLoading(false);
      return;
    }
    
    if (formData.totalQty <= 0) {
      setError('Total Quantity must be greater than 0');
      setLoading(false);
      return;
    }
    
    // Validate details
    for (let i = 0; i < formData.details.length; i++) {
      const detail = formData.details[i];
      if (!detail.cavityNumber) {
        setError(`Detail #${i + 1}: Cavity Number is required`);
        setLoading(false);
        return;
      }
      
      if (!detail.reason) {
        setError(`Detail #${i + 1}: Reason is required`);
        setLoading(false);
        return;
      }
    }
    
    // Check if total quantity matches details count
    if (formData.totalQty !== formData.details.length) {
      setError(`Total quantity (${formData.totalQty}) must match the number of rejection details (${formData.details.length}).`);
      setLoading(false);
      return;
    }
    
    // Clear any previous errors
    setError(null);
    
    try {
      // Format the data for API
      const rejectionData = {
        partId: formData.partId,
        heatCode: formData.heatCode,
        totalQty: formData.totalQty,
        details: formData.details.map(d => ({
          CavityNumber: d.cavityNumber,  // Capitalize to match backend DTO
          Reason: d.reason               // Capitalize to match backend DTO
        }))
      };
      
      if (editingRecord) {
        // Update existing record
        console.log('Updating rejection record:', rejectionData);
        await rejectionService.updateRejection(editingRecord.id, rejectionData);
        alert('Rejection record updated successfully!');
      } else {
        // Create new record
        console.log('Creating rejection record:', rejectionData);
        await rejectionService.createRejection(rejectionData);
        alert('Rejection record created successfully!');
      }
      
      // Reset form
      setFormData({
        partId: '',
        heatCode: '',
        totalQty: 0,
        details: []
      });
      
      // Notify parent component
      onRejectionAdded();
    } catch (err) {
      let errorMessage = editingRecord 
        ? 'Failed to update Rejection record' 
        : 'Failed to create Rejection record';
      
      // Try to extract a more specific error message from the response
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'string') {
          errorMessage = err.response.data;
        } else if (err.response.data.message) {
          errorMessage = err.response.data.message;
        }
      }
      
      setError(errorMessage);
      console.error('Error with Rejection record:', err);
      
      // Show error alert
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Get all available part IDs from process parts data
  const availablePartIds = [...new Set(processParts.map(item => item.partId))];

  if (loading && !editingRecord && processParts.length === 0) {
    return <div className="loading">Loading process parts data...</div>;
  }

  return (
    <div className="rejection-form">
      <h3>{editingRecord ? 'Edit Rejection Record' : 'Create New Rejection Record'}</h3>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="section-title">Basic Information</div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="partId">Part ID</label>
            <select
              id="partId"
              name="partId"
              value={formData.partId}
              onChange={handleChange}
              required
            >
              <option value="">Select Part ID</option>
              {availablePartIds.map(partId => (
                <option key={partId} value={partId}>
                  {partId}
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="heatCode">Heat Code</label>
            <select
              id="heatCode"
              name="heatCode"
              value={formData.heatCode}
              onChange={handleChange}
              required
              disabled={!formData.partId || availableHeatCodes.length === 0}
            >
              <option value="">Select Heat Code</option>
              {availableHeatCodes.map(heatCode => (
                <option key={heatCode} value={heatCode}>
                  {heatCode}
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="totalQty">Total Quantity</label>
            <input
              type="number"
              id="totalQty"
              name="totalQty"
              value={formData.totalQty}
              onChange={handleChange}
              min="1"
              required
            />
          </div>
        </div>
        
        {formData.totalQty > 0 && (
          <div className="rejection-details">
            <h4>Rejection Details</h4>
            
            {formData.details.map((detail, index) => (
              <div key={index} className="rejection-detail-row">
                <div className="form-group">
                  <label htmlFor={`cavityNumber-${index}`}>Cavity Number</label>
                  <input
                    type="text"
                    id={`cavityNumber-${index}`}
                    value={detail.cavityNumber}
                    onChange={(e) => handleDetailChange(index, 'cavityNumber', e.target.value)}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor={`reason-${index}`}>Reason</label>
                  <input
                    type="text"
                    id={`reason-${index}`}
                    value={detail.reason}
                    onChange={(e) => handleDetailChange(index, 'reason', e.target.value)}
                    required
                  />
                </div>
              </div>
            ))}
          </div>
        )}
        
        <div className="form-actions">
          {editingRecord && (
            <button type="button" className="cancel-btn" onClick={onCancelEdit}>
              Cancel
            </button>
          )}
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Saving...' : (editingRecord ? 'Update' : 'Submit')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RejectionForm;