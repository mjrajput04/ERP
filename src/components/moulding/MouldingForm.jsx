import React, { useState, useEffect } from 'react';
import mouldingService from '../../services/mouldingService';
import './Moulding.css';

const MouldingForm = ({ onMouldingAdded, editingMoulding, onCancelEdit }) => {
  const initialFormState = {
    heatCode: '',
    partId: '',
    partName: '',
    startTime: '',
    endTime: '',
    mouldCavity: '',
    quantity: 0,
    usedCores: [], // Array to store individual core usage
    pendingRejections: [] // Array to store rejections before saving
  };

  const [formData, setFormData] = useState(initialFormState);
  const [heatCodes, setHeatCodes] = useState([]);
  const [productDetails, setProductDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [filteredHeatCodes, setFilteredHeatCodes] = useState([]);
  const [showPartDropdown, setShowPartDropdown] = useState(false);
  const [filteredParts, setFilteredParts] = useState([]);
  const [allParts, setAllParts] = useState([]);
  const [showRejectionForm, setShowRejectionForm] = useState(false);
  const [rejectionData, setRejectionData] = useState({ rejectedQuantity: '', reason: '' });
  const [rejections, setRejections] = useState([]);


  // Load heat codes and parts on component mount
  useEffect(() => {
    const fetchHeatCodesAndMouldings = async () => {
      try {
        // Get all heat codes
        const heatCodesData = await mouldingService.getHeatCodes();
        
        // Get all existing mouldings
        const mouldingsData = await mouldingService.getMouldings();
        
        // Extract heat codes that already have moulding records
        const usedHeatCodes = new Set(mouldingsData.map(m => m.heatCode));
        
        // Filter out heat codes that already have moulding records
        const availableHeatCodes = heatCodesData.filter(hc => !usedHeatCodes.has(hc.heatCode));
        
        console.log('Available heat codes:', availableHeatCodes);
        setHeatCodes(availableHeatCodes);
        
        // Get all parts from product module
        const response = await fetch('http://69.62.80.180:5001/api/Product');
        const partsData = await response.json();
        setAllParts(partsData);
        

      } catch (err) {
        setError('Failed to fetch data');
        console.error(err);
      }
    };

    fetchHeatCodesAndMouldings();
  }, []);

  // Set form data when editing an existing moulding
  useEffect(() => {
    if (editingMoulding) {
      // Format times for input fields (HH:MM format)
      const formatTime = (timeString) => {
        const time = new Date(`2000-01-01T${timeString}`);
        return time.toTimeString().substring(0, 5);
      };

      // When editing, make sure the current heat code is in the list
      const currentHeatCodeExists = heatCodes.some(hc => hc.heatCode === editingMoulding.heatCode);
      if (!currentHeatCodeExists) {
        setHeatCodes(prevCodes => [
          ...prevCodes,
          {
            heatCode: editingMoulding.heatCode,
            partId: editingMoulding.partId,
            partName: ''
          }
        ]);
      }

      // Set rejections if available
      if (editingMoulding.rejections) {
        setRejections(editingMoulding.rejections);
      }

      // Fetch product details first, then set form data
      fetchProductDetails(editingMoulding.partId).then(productData => {
        // Initialize usedCores array from existing data or create new one
        let usedCores = [];
        if (editingMoulding.usedCores && editingMoulding.usedCores.length > 0) {
          usedCores = editingMoulding.usedCores;
        } else if (productData && productData.productCores) {
          // Create default usedCores from product cores
          usedCores = productData.productCores.map(core => ({
            coreId: core.id,
            coreName: core.coreName,
            quantity: Math.round(editingMoulding.quantity * core.perPieceCore)
          }));
        }

        setFormData({
          heatCode: editingMoulding.heatCode,
          partId: editingMoulding.partId,
          partName: editingMoulding.partName || '',
          startTime: formatTime(editingMoulding.startTime),
          endTime: formatTime(editingMoulding.endTime),
          mouldCavity: editingMoulding.mouldCavity,
          quantity: editingMoulding.quantity,
          usedCores: usedCores
        });
      });
    }
  }, [editingMoulding, heatCodes]);

  // Fetch product details when heat code is selected
  const fetchProductDetails = async (partId) => {
    try {
      setLoading(true);
      const data = await mouldingService.getProductDetails(partId);
      setProductDetails(data);
      setLoading(false);
      return data; // Return data for promise chaining
    } catch (err) {
      setError('Failed to fetch product details');
      setLoading(false);
      console.error(err);
      return null;
    }
  };

  // Handle heat code selection from dropdown
  const handleHeatCodeSelect = (selectedHeatCode) => {
    const selectedHeatCodeData = heatCodes.find(hc => hc.heatCode === selectedHeatCode);
    
    if (selectedHeatCodeData) {
      setFormData({
        ...formData,
        heatCode: selectedHeatCode,
        partId: selectedHeatCodeData.partId,
        usedCores: [] // Reset usedCores when heat code changes
      });
      
      // Fetch product details and initialize usedCores
      fetchProductDetails(selectedHeatCodeData.partId).then(data => {
        if (data && data.productCores && data.productCores.length > 0) {
          // Initialize usedCores with default values
          const usedCores = data.productCores.map(core => ({
            coreId: core.id,
            coreName: core.coreName,
            quantity: 0
          }));
          
          setFormData(prevState => ({
            ...prevState,
            usedCores
          }));
        }
      });
    }
  };

  // Handle manual heat code input
  const handleHeatCodeInput = (e) => {
    const heatCode = e.target.value;
    setFormData({
      ...formData,
      heatCode: heatCode
    });
    
    // Filter heat codes based on input
    const filtered = heatCodes.filter(hc => 
      hc.heatCode.toLowerCase().includes(heatCode.toLowerCase())
    );
    setFilteredHeatCodes(filtered);
    setShowDropdown(heatCode.length > 0 && filtered.length > 0);
    
    // Check if manually entered heat code matches any existing one
    const matchingHeatCode = heatCodes.find(hc => hc.heatCode === heatCode);
    if (matchingHeatCode) {
      handleHeatCodeSelect(heatCode);
    }
  };

  // Handle dropdown item click
  const handleDropdownSelect = (heatCode) => {
    handleHeatCodeSelect(heatCode);
    setShowDropdown(false);
  };

  // Handle input focus
  const handleInputFocus = () => {
    setFilteredHeatCodes(heatCodes);
    setShowDropdown(heatCodes.length > 0);
  };

  // Handle input blur
  const handleInputBlur = () => {
    setTimeout(() => setShowDropdown(false), 200);
  };

  // Handle part ID input
  const handlePartIdInput = (e) => {
    const partId = e.target.value;
    const selectedPart = allParts.find(part => part.partId === partId);
    
    setFormData({
      ...formData,
      partId: partId,
      partName: selectedPart ? selectedPart.partName : ''
    });
    
    // Filter parts based on input
    const filtered = allParts.filter(part => 
      part.partId.toLowerCase().includes(partId.toLowerCase())
    );
    setFilteredParts(filtered);
    setShowPartDropdown(partId.length > 0 && filtered.length > 0);
  };

  // Handle part dropdown select
  const handlePartDropdownSelect = (partId) => {
    const selectedPart = allParts.find(part => part.partId === partId);
    setFormData({
      ...formData,
      partId: partId,
      partName: selectedPart ? selectedPart.partName : ''
    });
    setShowPartDropdown(false);
    fetchProductDetails(partId);
  };

  // Handle part input focus
  const handlePartInputFocus = () => {
    setFilteredParts(allParts);
    setShowPartDropdown(allParts.length > 0);
  };

  // Handle part input blur
  const handlePartInputBlur = () => {
    setTimeout(() => setShowPartDropdown(false), 200);
  };



  // Handle mould cavity input change
  const handleMouldCavityChange = (e) => {
    const mouldCavity = parseInt(e.target.value) || 0;
    
    // Calculate quantity based on mould cavity and cavity per box
    let quantity = 0;
    if (productDetails && productDetails.cavityPerBox) {
      quantity = mouldCavity * productDetails.cavityPerBox;
    }
    
    // Calculate default used cores based on quantity and core info
    let usedCores = [];
    if (productDetails && productDetails.productCores && productDetails.productCores.length > 0) {
      usedCores = productDetails.productCores.map(core => ({
        coreId: core.id,
        coreName: core.coreName,
        quantity: Math.round(quantity * core.perPieceCore)
      }));
    }
    
    setFormData({
      ...formData,
      mouldCavity,
      quantity,
      usedCores
    });
  };
  
  // Handle individual core quantity change
  const handleCoreQuantityChange = (coreId, value) => {
    const quantity = parseInt(value) || 0;
    const updatedCores = formData.usedCores.map(core => 
      core.coreId === coreId ? { ...core, quantity } : core
    );
    
    setFormData({
      ...formData,
      usedCores: updatedCores
    });
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Handle rejection form input changes
  const handleRejectionInputChange = (e) => {
    const { name, value } = e.target;
    setRejectionData({
      ...rejectionData,
      [name]: value
    });
  };

  // Handle add rejection button click
  const handleAddRejection = () => {
    setShowRejectionForm(true);
    setRejectionData({ rejectedQuantity: '', reason: '' });
  };

  // Handle rejection form submission
  const handleRejectionSubmit = async () => {
    
    if (!rejectionData.rejectedQuantity || !rejectionData.reason) {
      setError('Both rejected quantity and reason are required');
      return;
    }
    
    const newRejection = {
      rejectedQuantity: parseInt(rejectionData.rejectedQuantity),
      reason: rejectionData.reason,
      createdAt: new Date().toISOString()
    };
    
    if (editingMoulding) {
      // If editing, save to database immediately
      try {
        setLoading(true);
        const savedRejection = await mouldingService.addRejection(editingMoulding.id, {
          mouldingId: editingMoulding.id,
          rejectedQuantity: parseInt(rejectionData.rejectedQuantity),
          reason: rejectionData.reason
        });
        
        setRejections([...rejections, savedRejection]);
        alert('Rejection added successfully!');
      } catch (err) {
        setError('Failed to add rejection');
        console.error(err);
        return;
      } finally {
        setLoading(false);
      }
    } else {
      // If creating, add to pending rejections
      const updatedPendingRejections = [...(formData.pendingRejections || []), newRejection];
      setFormData({ ...formData, pendingRejections: updatedPendingRejections });
      setRejections([...rejections, newRejection]);
    }
    
    setShowRejectionForm(false);
    setRejectionData({ rejectedQuantity: '', reason: '' });
    setError('');
  };

  // Handle cancel rejection
  const handleCancelRejection = () => {
    setShowRejectionForm(false);
    setRejectionData({ rejectedQuantity: '', reason: '' });
    setError('');
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
     
      
      // Format time values to ensure they're in the correct format (HH:MM:SS)
      const formatTimeForApi = (timeString) => {
        if (!timeString) return '00:00:00';
        // If time is in HH:MM format, add :00 for seconds
        return timeString.includes(':') && timeString.split(':').length === 2 
          ? `${timeString}:00` 
          : timeString;
      };
      
      // Create a simple object with only the required fields
      const totalUsedCore = formData.usedCores.reduce((total, core) => total + (parseInt(core.quantity) || 0), 0);
      
      // Format core usages for API
      const coreUsages = formData.usedCores.map(core => ({
        coreName: core.coreName,
        quantity: parseInt(core.quantity) || 0
      }));
      
      const formattedData = {
        heatCode: formData.heatCode,
        partId: formData.partId,
        PartName: formData.partName,
        startTime: formatTimeForApi(formData.startTime),
        endTime: formatTimeForApi(formData.endTime),
        mouldCavity: parseInt(formData.mouldCavity) || 0,
        quantity: parseInt(formData.quantity) || 0,
        usedCore: totalUsedCore,
        coreUsages: coreUsages
      };
      
      // Ensure mouldCavity and quantity are numbers
      if (isNaN(formattedData.mouldCavity) || formattedData.mouldCavity <= 0) {
        setError('Mould cavity must be a positive number');
        setLoading(false);
        return;
      }
      
      if (isNaN(formattedData.quantity) || formattedData.quantity <= 0) {
        setError('Quantity must be a positive number');
        setLoading(false);
        return;
      }
      
      console.log('Submitting moulding data:', formattedData);
      
      // Debug validation
      const validateData = () => {
        const issues = [];
        
        if (!formattedData.heatCode) issues.push('Heat code is missing');
        if (!formattedData.partId) issues.push('Part ID is missing');
        if (!formattedData.startTime) issues.push('Start time is missing');
        if (!formattedData.endTime) issues.push('End time is missing');
        if (formattedData.mouldCavity <= 0) issues.push('Mould cavity must be greater than 0');
        if (formattedData.quantity <= 0) issues.push('Quantity must be greater than 0');
        
        // Check time format
        const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/;
        if (!timeRegex.test(formattedData.startTime)) issues.push('Start time format is invalid');
        if (!timeRegex.test(formattedData.endTime)) issues.push('End time format is invalid');
        
        return issues;
      };
      
      const validationIssues = validateData();
      if (validationIssues.length > 0) {
        setError(`Validation failed: ${validationIssues.join(', ')}`);
        setLoading(false);
        return;
      }
      
      let result;
      try {
        if (editingMoulding) {
          result = await mouldingService.updateMoulding(editingMoulding.id, formattedData);
          console.log('Moulding updated successfully:', result);
          alert('Moulding batch updated successfully!');
        } else {
          result = await mouldingService.createMoulding(formattedData);
          console.log('Moulding created successfully:', result);
          alert('Moulding batch created successfully!');
        }
      } catch (error) {
        console.error('Error from API:', error.response?.data || error.message);
        throw error; // Re-throw to be caught by the outer try/catch
      }
      
      // Save pending rejections if any
      if (!editingMoulding && formData.pendingRejections && formData.pendingRejections.length > 0) {
        try {
          for (const rejection of formData.pendingRejections) {
            await mouldingService.addRejection(result.id, {
              mouldingId: result.id,
              rejectedQuantity: rejection.rejectedQuantity,
              reason: rejection.reason
            });
          }
          console.log('Pending rejections saved successfully');
        } catch (rejectionError) {
          console.error('Error saving rejections:', rejectionError);
          alert('Moulding saved but failed to save some rejections');
        }
      }
      
      setLoading(false);
      setFormData(initialFormState);
      setProductDetails(null);
      setRejections([]);
      
      // Call the onMouldingAdded callback to notify parent component
      if (onMouldingAdded) {
        onMouldingAdded(result);
      }
      
      if (editingMoulding && onCancelEdit) {
        onCancelEdit();
      }
    } catch (err) {
      let errorMessage = 'Failed to save moulding data';
      
      // Try to extract a more specific error message from the response
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'string') {
          errorMessage = err.response.data;
        } else if (err.response.data.message) {
          errorMessage = err.response.data.message;
        }
      }
      
      setError(errorMessage);
      setLoading(false);
      console.error('Form submission error:', err);
    }
  };

  return (
    <div className="moulding-form">
      <h3>{editingMoulding ? 'Edit Moulding' : 'New Moulding'}</h3>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="heatCode">Heat Code</label>
            <div className="heat-code-combo">
              <input
                type="text"
                id="heatCode"
                name="heatCode"
                className="form-control"
                value={formData.heatCode}
                onChange={handleHeatCodeInput}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
                placeholder="Enter or select heat code"
                required
                disabled={editingMoulding}
                autoComplete="off"
              />
              {showDropdown && (
                <div className="dropdown-list">
                  {filteredHeatCodes.map(hc => (
                    <div 
                      key={hc.heatCode} 
                      className="dropdown-item"
                      onClick={() => handleDropdownSelect(hc.heatCode)}
                    >
                      {hc.heatCode}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="partId">Part ID</label>
            <div className="part-id-combo">
              <input
                type="text"
                id="partId"
                name="partId"
                className="form-control"
                value={formData.partId}
                onChange={handlePartIdInput}
                onFocus={handlePartInputFocus}
                onBlur={handlePartInputBlur}
                placeholder="Enter or select part ID"
                autoComplete="off"
              />
              {showPartDropdown && (
                <div className="dropdown-list">
                  {filteredParts.map(part => (
                    <div 
                      key={part.partId} 
                      className="dropdown-item"
                      onClick={() => handlePartDropdownSelect(part.partId)}
                    >
                      {part.partId}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="partName">Part Name</label>
            <input
              type="text"
              id="partName"
              name="partName"
              className="form-control read-only"
              value={formData.partName}
              readOnly
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="startTime">Start Moulding Time</label>
            <input
              type="time"
              id="startTime"
              name="startTime"
              className="form-control"
              value={formData.startTime}
              onChange={handleInputChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="endTime">End Moulding Time</label>
            <input
              type="time"
              id="endTime"
              name="endTime"
              className="form-control"
              value={formData.endTime}
              onChange={handleInputChange}
              required
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="mouldCavity">Mould Cavity</label>
            <input
              type="number"
              id="mouldCavity"
              name="mouldCavity"
              className="form-control"
              value={formData.mouldCavity}
              onChange={handleMouldCavityChange}
              min="1"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="quantity">Quantity</label>
            <input
              type="number"
              id="quantity"
              name="quantity"
              className="form-control"
              value={formData.quantity}
              onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
              min="0"
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group core-usage-section">
            <label>Core Usage</label>
            <div className="core-usage-list">
              {productDetails && productDetails.productCores && productDetails.productCores.length > 0 ? (
                formData.usedCores.map((core, index) => (
                  <div key={core.coreId} className="core-usage-item">
                    <span className="core-name">Core Name: {core.coreName}</span>
                    <div className="core-quantity">
                      <label htmlFor={`core-${core.coreId}`}>Used Core:</label>
                      <input
                        type="number"
                        id={`core-${core.coreId}`}
                        value={core.quantity}
                        onChange={(e) => handleCoreQuantityChange(core.coreId, e.target.value === '' ? '' : e.target.value)}
                        min="0"
                        className="form-control"
                        required
                      />
                    </div>
                  </div>
                ))
              ) : (
                <span className="text-muted">No core information available</span>
              )}
            </div>
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group rejection-section">
            <div className="rejection-header">
              <label>Rejections</label>
              <button 
                type="button" 
                className="add-rejection-btn"
                onClick={handleAddRejection}
                disabled={loading}
              >
                Add Rejection
              </button>
            </div>
              
              {rejections.length > 0 && (
                <div className="rejections-list">
                  {rejections.map((rejection, index) => (
                    <div key={rejection.id || index} className="rejection-item">
                      <span>Qty: {rejection.rejectedQuantity}</span>
                      <span>Reason: {rejection.reason}</span>
                      <span>Date: {new Date(rejection.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              )}
              
              {showRejectionForm && (
                <div className="rejection-form">
                  <h4>Add Rejection</h4>
                  <div className="rejection-form-row">
                    <div className="form-group">
                      <label htmlFor="rejectedQuantity">Rejected Mould Qty</label>
                      <input
                        type="number"
                        id="rejectedQuantity"
                        name="rejectedQuantity"
                        className="form-control"
                        value={rejectionData.rejectedQuantity}
                        onChange={handleRejectionInputChange}
                        min="1"
                        required
                      />
                    </div>
                    
                    <div className="form-group">
                      <label htmlFor="reason">Reason</label>
                      <input
                        type="text"
                        id="reason"
                        name="reason"
                        className="form-control"
                        value={rejectionData.reason}
                        onChange={handleRejectionInputChange}
                        required={rejectionData.rejectedQuantity > 0}
                        placeholder="Enter rejection reason"
                      />
                    </div>
                  </div>
                  
                  <div className="rejection-form-buttons">
                    <button 
                      type="button" 
                      className="submit-btn"
                      onClick={handleRejectionSubmit}
                      disabled={loading}
                    >
                      {loading ? 'Adding...' : 'Add Rejection'}
                    </button>
                    <button 
                      type="button" 
                      className="cancel-btn"
                      onClick={handleCancelRejection}
                      disabled={loading}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        
        <div>
          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading}
          >
            {loading ? 'Saving...' : (editingMoulding ? 'Update' : 'Save')}
          </button>
          
          {editingMoulding && (
            <button 
              type="button" 
              className="cancel-btn"
              onClick={onCancelEdit}
              disabled={loading}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default MouldingForm;