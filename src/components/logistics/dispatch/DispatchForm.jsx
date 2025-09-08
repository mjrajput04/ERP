import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import dispatchService from '../../../services/dispatchService';
import './Dispatch.css';

const DispatchForm = ({ onCancel }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    poNumber: '',
    customerId: null,
    customerName: '',
    customerAddress: '',
    customerContact: '',
    deliveryDate: '',
    dispatchDate: new Date().toISOString().split('T')[0],
    transportDetails: '',
    note: '',
    items: []
  });

  const [allPONumbers, setAllPONumbers] = useState([]);
  const [availableParts, setAvailableParts] = useState([]);
  const [selectedParts, setSelectedParts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [filteredPOs, setFilteredPOs] = useState([]);

  // Load all PO numbers on component mount
  useEffect(() => {
    const fetchAllPONumbers = async () => {
      try {
        const data = await dispatchService.getAllPONumbers();
        setAllPONumbers(data);
        setFilteredPOs(data);
      } catch (error) {
        setError('Failed to load PO numbers');
        console.error(error);
      }
    };

    fetchAllPONumbers();
  }, []);

  // Filter POs based on input
  useEffect(() => {
    if (formData.poNumber) {
      const filtered = allPONumbers.filter(po => 
        po.poNumber.toLowerCase().includes(formData.poNumber.toLowerCase()) ||
        po.customerName.toLowerCase().includes(formData.poNumber.toLowerCase())
      );
      setFilteredPOs(filtered);
    } else {
      setFilteredPOs(allPONumbers);
    }
  }, [formData.poNumber, allPONumbers]);

  // Load dispatch data if editing
  useEffect(() => {
    if (isEditing) {
      const fetchDispatch = async () => {
        try {
          setLoading(true);
          const data = await dispatchService.getDispatch(id);
          
          // Format date for input field
          const formattedDate = new Date(data.dispatchDate).toISOString().split('T')[0];
          
          setFormData({
            poNumber: data.poNumber,
            customerId: data.customerId,
            customerName: data.customerName,
            dispatchDate: formattedDate,
            transportDetails: data.transportDetails,
            note: data.note || '',
            items: data.items.map(item => ({
              partId: item.partId,
              partName: item.partName,
              quantity: item.quantity,
              maxQuantity: item.quantity // Will be updated when available parts are loaded
            }))
          });
          
          // Load PO details for this PO
          if (data.poNumber) {
            fetchPODetails(data.poNumber, data.items);
          }
          
          setLoading(false);
        } catch (error) {
          setError('Failed to load dispatch data');
          setLoading(false);
          console.error(error);
        }
      };

      fetchDispatch();
    }
  }, [id, isEditing]);

  // Fetch PO details including customer info and available parts
  const fetchPODetails = async (poNumber, currentItems = []) => {
    try {
      setLoading(true);
      
      // Get PO details for customer info
      const poDetails = await dispatchService.getPODetails(poNumber);
      
      // Update customer info
      setFormData(prev => ({
        ...prev,
        customerId: poDetails.customerId,
        customerName: poDetails.customerName,
        customerAddress: poDetails.customerAddress,
        customerContact: poDetails.customerContact,
        deliveryDate: new Date(poDetails.deliveryDate).toLocaleDateString()
      }));
      
      // Get available parts (only completed felting parts)
      const availablePartsData = await dispatchService.getAvailableParts();
      
      // If editing, adjust available quantities to include current dispatch quantities
      if (currentItems.length > 0) {
        const updatedParts = availablePartsData.map(part => {
          const currentItem = currentItems.find(item => item.partId === part.partId);
          return currentItem ? {
            ...part,
            availableQty: part.availableQty + currentItem.quantity
          } : part;
        });
        setAvailableParts(updatedParts);
      } else {
        setAvailableParts(availablePartsData);
      }
      
      setLoading(false);
    } catch (error) {
      setError('Failed to load PO details');
      setLoading(false);
      console.error(error);
    }
  };
  


  const handlePOSelect = (po) => {
    setFormData(prev => ({
      ...prev,
      poNumber: po.poNumber,
      customerId: po.customerId,
      customerName: po.customerName,
      items: []
    }));
    setShowDropdown(false);
    fetchPODetails(po.poNumber);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'poNumber') {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
      setShowDropdown(true);
      
      // Check if exact match exists
      const exactMatch = allPONumbers.find(po => po.poNumber === value);
      if (exactMatch) {
        setFormData(prev => ({
          ...prev,
          customerId: exactMatch.customerId,
          customerName: exactMatch.customerName,
          items: []
        }));
        fetchPODetails(value);
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handlePartSelect = (e) => {
    const partId = e.target.value;
    if (!partId) return;
    
    const selectedPart = availableParts.find(part => part.partId === partId);
    if (!selectedPart) return;
    
    // Check if part is already added
    if (formData.items.some(item => item.partId === partId)) {
      setError('This part is already added');
      return;
    }
    
    // Add part to selected parts
    setSelectedParts(prev => [...prev, selectedPart]);
    
    // Add part to form data
    setFormData(prev => ({
      ...prev,
      items: [
        ...prev.items,
        {
          partId: selectedPart.partId,
          partName: selectedPart.partName,
          quantity: 0,
          maxQuantity: selectedPart.availableQty
        }
      ]
    }));
    
    setError('');
  };

  const handleItemChange = (index, e) => {
    const { name, value } = e.target;
    const newValue = name === 'quantity' ? (value === '' ? '' : parseInt(value, 10) || 0) : value;
    
    const updatedItems = [...formData.items];
    updatedItems[index] = {
      ...updatedItems[index],
      [name]: newValue
    };
    
    setFormData(prev => ({
      ...prev,
      items: updatedItems
    }));
  };

  const handleRemoveItem = (index) => {
    const updatedItems = [...formData.items];
    updatedItems.splice(index, 1);
    
    setFormData(prev => ({
      ...prev,
      items: updatedItems
    }));
  };

  const validateForm = () => {
    if (!formData.poNumber) {
      setError('PO Number is required');
      return false;
    }
    
    if (!formData.dispatchDate) {
      setError('Dispatch Date is required');
      return false;
    }
    
    if (!formData.transportDetails) {
      setError('Transport Details are required');
      return false;
    }
    
    if (formData.items.length === 0) {
      setError('At least one part must be added');
      return false;
    }
    
    for (const item of formData.items) {
      if (item.quantity <= 0) {
        setError(`Quantity for ${item.partName} must be greater than 0`);
        return false;
      }
      
      if (item.quantity > item.maxQuantity) {
        setError(`Quantity for ${item.partName} exceeds available quantity (${item.maxQuantity})`);
        return false;
      }
    }
    
    setError('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      setLoading(true);
      
      // Prepare data for submission
      const submitData = {
        poNumber: formData.poNumber,
        dispatchDate: new Date(formData.dispatchDate).toISOString(),
        transportDetails: formData.transportDetails,
        note: formData.note,
        items: formData.items.map(item => ({
          partId: item.partId,
          partName: item.partName,
          quantity: item.quantity
        }))
      };
      
      if (isEditing) {
        await dispatchService.updateDispatch(id, submitData);
        setSuccess('Dispatch updated successfully');
      } else {
        await dispatchService.createDispatch(submitData);
        setSuccess('Dispatch created successfully');
        
        // Reset form after successful creation
        setFormData({
          poNumber: '',
          customerId: null,
          customerName: '',
          customerAddress: '',
          customerContact: '',
          deliveryDate: '',
          dispatchDate: new Date().toISOString().split('T')[0],
          transportDetails: '',
          note: '',
          items: []
        });
        setSelectedParts([]);
      }
      
      setLoading(false);
      
      // Navigate back after a short delay
      setTimeout(() => {
        navigate('/logistics/dispatch');
      }, 1500);
    } catch (error) {
      setError(error.response?.data || 'Failed to save dispatch');
      setLoading(false);
      console.error(error);
    }
  };

  if (loading) {
    return <div className="dispatch-container">Loading...</div>;
  }

  return (
    <div className="dispatch-container">
      <div className="dispatch-header">
        <h2>{isEditing ? 'Edit Dispatch' : 'Create New Dispatch'}</h2>
      </div>
      
      <form className="dispatch-form" onSubmit={handleSubmit}>
        <div className="dispatch-form-row">
          <div className="dispatch-form-group" style={{ position: 'relative' }}>
            <label htmlFor="poNumber">PO Number *</label>
            <input
              type="text"
              id="poNumber"
              name="poNumber"
              value={formData.poNumber}
              onChange={handleChange}
              onFocus={() => setShowDropdown(true)}
              onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
              placeholder="Type or select PO Number"
              required
              disabled={isEditing}
            />
            {showDropdown && filteredPOs.length > 0 && (
              <div className="dispatch-dropdown" style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                backgroundColor: 'white',
                border: '1px solid #ccc',
                borderRadius: '4px',
                maxHeight: '200px',
                overflowY: 'auto',
                zIndex: 1000,
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}>
                {filteredPOs.map((po) => (
                  <div
                    key={po.poNumber}
                    className="dispatch-dropdown-item"
                    onClick={() => handlePOSelect(po)}
                    style={{
                      padding: '8px 12px',
                      cursor: 'pointer',
                      borderBottom: '1px solid #eee'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#f5f5f5'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
                  >
                    {po.poNumber} - {po.customerName}
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="dispatch-form-group">
            <label htmlFor="dispatchDate">Dispatch Date *</label>
            <input
              type="date"
              id="dispatchDate"
              name="dispatchDate"
              value={formData.dispatchDate}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        
        {formData.customerName && (
          <div className="dispatch-form-row">
            <div className="dispatch-form-group">
              <label>Customer Information</label>
              <div className="dispatch-customer-info">
                <p><strong>Name:</strong> {formData.customerName}</p>
                {formData.customerAddress && <p><strong>Address:</strong> {formData.customerAddress}</p>}
                {formData.customerContact && <p><strong>Contact:</strong> {formData.customerContact}</p>}
                {formData.deliveryDate && <p><strong>Delivery Date:</strong> {formData.deliveryDate}</p>}
              </div>
            </div>
          </div>
        )}
        
        <div className="dispatch-form-row">
          <div className="dispatch-form-group">
            <label htmlFor="transportDetails">Transport Details *</label>
            <input
              type="text"
              id="transportDetails"
              name="transportDetails"
              value={formData.transportDetails}
              onChange={handleChange}
              placeholder="Enter transport details"
              required
            />
          </div>
        </div>
        
        <div className="dispatch-form-row">
          <div className="dispatch-form-group">
            <label htmlFor="note">Note (Optional)</label>
            <textarea
              id="note"
              name="note"
              value={formData.note}
              onChange={handleChange}
              placeholder="Enter any additional notes"
              rows="3"
            />
          </div>
        </div>
        
        <h3>Parts</h3>
        
        {formData.poNumber && (
          <div className="dispatch-form-row">
            <div className="dispatch-form-group">
              <label htmlFor="partSelect">Add Part</label>
              <select
                id="partSelect"
                onChange={handlePartSelect}
                value=""
              >
                <option value="">Select a part to add</option>
                {availableParts
                  .filter(part => !formData.items.some(item => item.partId === part.partId))
                  .map(part => (
                    <option key={part.partId} value={part.partId}>
                      {part.partName} ({part.partId})
                    </option>
                  ))}
              </select>
            </div>
          </div>
        )}
        
        {formData.items.length > 0 && (
          <table className="dispatch-items-table">
            <thead>
              <tr>
                <th>Part ID</th>
                <th>Part Name</th>
                <th>Quantity</th>
                <th>Max Available</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {formData.items.map((item, index) => (
                <tr key={index}>
                  <td>{item.partId}</td>
                  <td>{item.partName}</td>
                  <td>
                    <input
                      type="number"
                      name="quantity"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, e)}
                      min="1"
                      max={item.maxQuantity}
                      required
                    />
                  </td>
                  <td>{item.maxQuantity}</td>
                  <td>
                    <button
                      type="button"
                      className="dispatch-remove-item-btn"
                      onClick={() => handleRemoveItem(index)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        
        {error && <div className="dispatch-error">{error}</div>}
        {success && <div className="dispatch-success">{success}</div>}
        
        <div className="dispatch-form-row" style={{ justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="dispatch-cancel-btn"
            onClick={onCancel || (() => navigate('/logistics/dispatch'))}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="dispatch-submit-btn"
            disabled={loading}
          >
            {loading ? 'Saving...' : isEditing ? 'Update Dispatch' : 'Create Dispatch'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DispatchForm;