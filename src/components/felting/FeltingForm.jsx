import React, { useState, useEffect } from 'react';
import feltingService from '../../services/feltingService';
import shotBlastingService from '../../services/shotBlastingService';
import './Felting.css';

const FeltingForm = ({ onFeltingAdded, editingRecord }) => {
  const [formData, setFormData] = useState({
    partId: '',
    date: new Date().toISOString().split('T')[0],
    shift: '',
    operatorName: '',
    inputQty: 0,
    outputQty: 0,
    hours: '',
    status: '',
    rejections: []
  });
  
  const [shotBlastingData, setShotBlastingData] = useState([]);
  const [feltingRecords, setFeltingRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showPartDropdown, setShowPartDropdown] = useState(false);
  const [filteredParts, setFilteredParts] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [shotBlastingData, feltingData] = await Promise.all([
          shotBlastingService.getShotBlastings(),
          feltingService.getFeltings()
        ]);
        setShotBlastingData(shotBlastingData);
        setFeltingRecords(feltingData);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch data');
        setLoading(false);
        console.error('Error fetching data:', err);
      }
    };

    fetchData();
  }, [editingRecord]);

  // If editing an existing record, populate the form
  useEffect(() => {
    if (editingRecord) {
      const dateString = new Date(editingRecord.date).toISOString().split('T')[0];
      
      setFormData({
        partId: editingRecord.partId,
        date: dateString,
        shift: editingRecord.shift,
        operatorName: editingRecord.operatorName,
        inputQty: editingRecord.inputQty,
        outputQty: editingRecord.outputQty,
        hours: editingRecord.hours,
        status: editingRecord.status,
        rejections: editingRecord.rejections.map(r => ({
          rejectionQty: r.rejectionQty,
          rejectionReason: r.rejectionReason
        }))
      });
    }
  }, [editingRecord]);

  const calculateRemainingQty = (partId) => {
    // Calculate total PCS/NOS from shotblasting
    const totalPcsNos = shotBlastingData
      .filter(item => item.partId === partId)
      .reduce((total, item) => total + (item.pcsNos || 0), 0);
    
    // Calculate used quantity from existing felting records (excluding current record if editing)
    const usedQty = feltingRecords
      .filter(record => record.partId === partId && (!editingRecord || record.id !== editingRecord.id))
      .reduce((total, record) => total + (record.inputQty || 0), 0);
    
    return Math.max(0, totalPcsNos - usedQty);
  };

  const handlePartIdInput = (e) => {
    const partId = e.target.value;
    const remainingQty = calculateRemainingQty(partId);
    
    setFormData(prev => ({
      ...prev,
      partId: partId,
      inputQty: remainingQty
    }));
    
    // Filter parts based on input and remaining quantity > 0
    const filtered = shotBlastingData.filter(item => 
      item.partId && 
      item.partId.toLowerCase().includes(partId.toLowerCase()) &&
      calculateRemainingQty(item.partId) > 0
    );
    const uniqueFiltered = [...new Set(filtered.map(item => item.partId))];
    setFilteredParts(uniqueFiltered);
    setShowPartDropdown(partId.length > 0 && uniqueFiltered.length > 0);
  };

  const handlePartDropdownSelect = (partId) => {
    const remainingQty = calculateRemainingQty(partId);
    
    setFormData(prev => ({
      ...prev,
      partId: partId,
      inputQty: remainingQty
    }));
    setShowPartDropdown(false);
  };

  const handlePartInputFocus = () => {
    const uniqueParts = [...new Set(shotBlastingData.map(item => item.partId).filter(Boolean))];
    const availableParts = uniqueParts.filter(partId => calculateRemainingQty(partId) > 0);
    setFilteredParts(availableParts);
    setShowPartDropdown(availableParts.length > 0);
  };

  const handlePartInputBlur = () => {
    setTimeout(() => setShowPartDropdown(false), 200);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRejectionChange = (index, field, value) => {
    const updatedRejections = [...formData.rejections];
    updatedRejections[index] = {
      ...updatedRejections[index],
      [field]: field === 'rejectionQty' ? parseInt(value, 10) : value
    };
    
    setFormData(prev => ({
      ...prev,
      rejections: updatedRejections
    }));
  };

  const addRejectionEntry = () => {
    setFormData(prev => ({
      ...prev,
      rejections: [...prev.rejections, { rejectionQty: 0, rejectionReason: '' }]
    }));
  };

  const removeRejectionEntry = (index) => {
    const updatedRejections = [...formData.rejections];
    updatedRejections.splice(index, 1);
    
    setFormData(prev => ({
      ...prev,
      rejections: updatedRejections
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
    
    // Validate input quantity against remaining available quantity
    const remainingQty = calculateRemainingQty(formData.partId);
    
    if (formData.inputQty > remainingQty) {
      setError(`Input quantity (${formData.inputQty}) cannot exceed remaining available quantity (${remainingQty})`);
      setLoading(false);
      return;
    }
    
    if (!formData.shift) {
      setError('Shift is required');
      setLoading(false);
      return;
    }
    
    if (!formData.operatorName) {
      setError('Operator Name is required');
      setLoading(false);
      return;
    }
    
    if (formData.inputQty <= 0) {
      setError('Input Quantity must be greater than 0');
      setLoading(false);
      return;
    }
    
    if (formData.outputQty <= 0) {
      setError('Output Quantity must be greater than 0');
      setLoading(false);
      return;
    }
    
    if (!formData.hours) {
      setError('Hours is required');
      setLoading(false);
      return;
    }
    
    if (!formData.status) {
      setError('Status is required');
      setLoading(false);
      return;
    }
    
    // Validate rejections if any
    for (let i = 0; i < formData.rejections.length; i++) {
      const rejection = formData.rejections[i];
      if (rejection.rejectionQty <= 0) {
        setError(`Rejection #${i + 1}: Quantity must be greater than 0`);
        setLoading(false);
        return;
      }
      
      if (!rejection.rejectionReason) {
        setError(`Rejection #${i + 1}: Reason is required`);
        setLoading(false);
        return;
      }
    }
    
    // Clear any previous errors
    setError(null);
    
    try {
      // Format the date properly
      const dateObj = new Date(formData.date);
      
      // Format the data for API
      const feltingData = {
        partId: formData.partId,
        date: dateObj.toISOString(),
        shift: formData.shift,
        operatorName: formData.operatorName,
        inputQty: parseInt(formData.inputQty, 10),
        outputQty: parseInt(formData.outputQty, 10),
        hours: formData.hours,
        status: formData.status,
        rejections: formData.rejections.map(r => ({
          rejectionQty: parseInt(r.rejectionQty, 10),
          rejectionReason: r.rejectionReason
        }))
      };
      
      if (editingRecord) {
        // Update existing record
        await feltingService.updateFelting(editingRecord.id, feltingData);
        alert('Felting record updated successfully!');
      } else {
        // Create new record
        await feltingService.createFelting(feltingData);
        alert('Felting record created successfully!');
      }
      
      // Reset form
      setFormData({
        partId: '',
        date: new Date().toISOString().split('T')[0],
        shift: '',
        operatorName: '',
        inputQty: 0,
        outputQty: 0,
        hours: '',
        status: '',
        rejections: []
      });
      
      // Notify parent component
      onFeltingAdded();
    } catch (err) {
      let errorMessage = editingRecord 
        ? 'Failed to update Felting record' 
        : 'Failed to create Felting record';
      
      // Try to extract a more specific error message from the response
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'string') {
          errorMessage = err.response.data;
        } else if (err.response.data.message) {
          errorMessage = err.response.data.message;
        }
      }
      
      setError(errorMessage);
      console.error('Error with Felting record:', err);
      
      // Show error alert
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Get unique part IDs from shot blasting data with remaining quantity > 0
  const availablePartIds = [...new Set(shotBlastingData.map(item => item.partId).filter(Boolean))]
    .filter(partId => calculateRemainingQty(partId) > 0);

  if (loading && !editingRecord) {
    return <div className="loading">Loading shot blasting data...</div>;
  }

  return (
    <div className="felting-form">
      <h3>{editingRecord ? 'Edit Felting Record' : 'Create New Felting Record'}</h3>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="section-title">Basic Information</div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="partId">Part ID</label>
            <div className="part-id-combo">
              <input
                type="text"
                id="partId"
                name="partId"
                value={formData.partId}
                onChange={handlePartIdInput}
                onFocus={handlePartInputFocus}
                onBlur={handlePartInputBlur}
                placeholder="Enter or select part ID"
                autoComplete="off"
                required
              />
              {showPartDropdown && (
                <div className="dropdown-list">
                  {availablePartIds.map(partId => (
                    <div 
                      key={partId} 
                      className="dropdown-item"
                      onClick={() => handlePartDropdownSelect(partId)}
                    >
                      {partId}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="date">Date</label>
            <input
              type="date"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="shift">Shift</label>
            <select
              id="shift"
              name="shift"
              value={formData.shift}
              onChange={handleChange}
              required
            >
              <option value="">Select Shift</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="operatorName">Operator Name</label>
            <input
              type="text"
              id="operatorName"
              name="operatorName"
              value={formData.operatorName}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="inputQty">Input Qty</label>
            <input
              type="number"
              id="inputQty"
              name="inputQty"
              value={formData.inputQty}
              onChange={handleChange}
              min="1"
              max={calculateRemainingQty(formData.partId) || undefined}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="outputQty">Output Qty</label>
            <input
              type="number"
              id="outputQty"
              name="outputQty"
              value={formData.outputQty}
              onChange={handleChange}
              min="1"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="hours">Hours</label>
            <input
              type="text"
              id="hours"
              name="hours"
              value={formData.hours}
              onChange={handleChange}
              placeholder="e.g. 2.5 hours"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="status">Status</label>
            <input
              type="text"
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              placeholder="e.g., Completed, In Process"
              required
            />
          </div>
        </div>
        
        <div className="rejection-entries">
          <h4>Rejection Entries</h4>
          
          {formData.rejections.map((rejection, index) => (
            <div key={index} className="rejection-entry">
              <div className="form-group">
                <label htmlFor={`rejectionQty-${index}`}>Rejection Qty</label>
                <input
                  type="number"
                  id={`rejectionQty-${index}`}
                  value={rejection.rejectionQty}
                  onChange={(e) => handleRejectionChange(index, 'rejectionQty', e.target.value)}
                  min="1"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor={`rejectionReason-${index}`}>Rejection Reason</label>
                <input
                  type="text"
                  id={`rejectionReason-${index}`}
                  value={rejection.rejectionReason}
                  onChange={(e) => handleRejectionChange(index, 'rejectionReason', e.target.value)}
                  required
                />
              </div>
              
              <button
                type="button"
                className="remove-rejection-btn"
                onClick={() => removeRejectionEntry(index)}
              >
                Remove
              </button>
            </div>
          ))}
          
          <button
            type="button"
            className="add-rejection-btn"
            onClick={addRejectionEntry}
          >
            Add Rejection Entry
          </button>
        </div>
        
        <div className="form-actions">
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Saving...' : (editingRecord ? 'Update' : 'Submit')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FeltingForm;