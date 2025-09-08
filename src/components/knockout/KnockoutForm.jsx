import React, { useState, useEffect } from 'react';
import knockoutService from '../../services/knockoutService';
import './Knockout.css';

const KnockoutForm = ({ onKnockoutAdded }) => {
  const [formData, setFormData] = useState({
    partId: '',
    totalPouredQty: 0,
    useHarpa: false,
    harpaMouldQty: 0,
    useHpml: false,
    hpmlMouldQty: 0,
    totalCavityCount: 0,
    knockoutTime: new Date(new Date().getTime() + (5.5 * 60 * 60 * 1000)).toISOString().slice(0, 16)
  });
  
  const [completedPourings, setCompletedPourings] = useState([]);
  const [productDetails, setProductDetails] = useState(null);
  const [knockoutRecords, setKnockoutRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [pouringResponse, knockoutResponse] = await Promise.all([
          fetch('http://69.62.80.180:5001/api/Pouring'),
          fetch('http://69.62.80.180:5001/api/knockout')
        ]);
        const pourings = await pouringResponse.json();
        const knockouts = await knockoutResponse.json();
        setCompletedPourings(pourings);
        setKnockoutRecords(knockouts);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch data');
        setLoading(false);
        console.error('Error fetching data:', err);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    // Calculate total cavity count when machine quantities change
    const calculateTotalCavity = () => {
      const harpaBoxes = formData.useHarpa ? formData.harpaMouldQty : 0;
      const hpmlBoxes = formData.useHpml ? formData.hpmlMouldQty : 0;
      const totalBoxes = harpaBoxes + hpmlBoxes;
      const cavityPerBox = productDetails ? productDetails.cavityPerBox : 1;
      const totalCavities = totalBoxes * cavityPerBox;
      
      setFormData(prev => ({
        ...prev,
        totalCavityCount: totalCavities
      }));
    };
    
    calculateTotalCavity();
  }, [formData.useHarpa, formData.harpaMouldQty, formData.useHpml, formData.hpmlMouldQty, productDetails]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else if (type === 'number') {
      setFormData(prev => ({
        ...prev,
        [name]: value === '' ? '' : parseInt(value, 10) || 0
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handlePartIdChange = async (e) => {
    const selectedPartId = e.target.value;
    
    // Calculate total poured quantity for selected part ID
    const totalPoured = completedPourings
      .filter(p => p.partId === selectedPartId)
      .reduce((sum, p) => sum + (p.pouredQuantity || 0), 0);
    
    // Calculate total knocked out boxes for selected part ID
    const totalKnockedOut = knockoutRecords
      .filter(k => k.partId === selectedPartId)
      .reduce((sum, k) => sum + ((k.useHarpa ? k.harpaMouldQty : 0) + (k.useHpml ? k.hpmlMouldQty : 0)), 0);
    
    // Remaining quantity = total poured - total knocked out
    const remainingQty = totalPoured - totalKnockedOut;
    
    // Fetch product details for cavity per box
    let productData = null;
    if (selectedPartId) {
      try {
        const response = await fetch(`http://69.62.80.180:5001/api/Product`);
        const products = await response.json();
        productData = products.find(p => p.partId === selectedPartId);
        setProductDetails(productData);
      } catch (err) {
        console.error('Error fetching product details:', err);
      }
    }
    
    setFormData(prev => ({
      ...prev,
      partId: selectedPartId,
      totalPouredQty: remainingQty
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
    
    if (!formData.useHarpa && !formData.useHpml) {
      setError('At least one machine (HARPA or HPML) must be selected');
      setLoading(false);
      return;
    }
    
    if (formData.useHarpa && formData.harpaMouldQty < 0) {
      setError('HARPA mould quantity must be a non-negative number');
      setLoading(false);
      return;
    }
    
    if (formData.useHpml && formData.hpmlMouldQty < 0) {
      setError('HPML mould quantity must be a non-negative number');
      setLoading(false);
      return;
    }
    
    if (!formData.knockoutTime) {
      setError('Knockout time is required');
      setLoading(false);
      return;
    }
    
    // Clear any previous errors
    setError(null);
    
    try {
      console.log('Sending knockout data:', formData);
      await knockoutService.createKnockout(formData);
      
      // Show success alert
      alert('Knockout record created successfully!');
      
      // Reset form
      setFormData({
        partId: '',
        totalPouredQty: 0,
        useHarpa: false,
        harpaMouldQty: 0,
        useHpml: false,
        hpmlMouldQty: 0,
        totalCavityCount: 0,
        knockoutTime: new Date(new Date().getTime() + (5.5 * 60 * 60 * 1000)).toISOString().slice(0, 16)
      });
      
      // Notify parent component
      onKnockoutAdded();
      
      // Refresh data
      const [pouringResponse, knockoutResponse] = await Promise.all([
        fetch('http://69.62.80.180:5001/api/Pouring'),
        fetch('http://69.62.80.180:5001/api/knockout')
      ]);
      const pourings = await pouringResponse.json();
      const knockouts = await knockoutResponse.json();
      setCompletedPourings(pourings);
      setKnockoutRecords(knockouts);
    } catch (err) {
      let errorMessage = 'Failed to create knockout record';
      
      // Try to extract a more specific error message from the response
      if (err.response && err.response.data) {
        console.log('Error response data:', err.response.data);
        if (typeof err.response.data === 'string') {
          errorMessage = err.response.data;
        } else if (err.response.data.message) {
          errorMessage = err.response.data.message;
        } else if (err.response.data.errors) {
          errorMessage = JSON.stringify(err.response.data.errors);
        }
      }
      
      setError(errorMessage);
      console.error('Error creating knockout:', err);
      console.error('Full error response:', err.response);
      
      // Show error alert
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading completed pourings...</div>;
  }

  return (
    <div className="knockout-form">
      <h3>Add Knockout Entry</h3>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="partId">Part ID</label>
            <select
              id="partId"
              name="partId"
              value={formData.partId}
              onChange={handlePartIdChange}
              required
            >
              <option value="">Select Part ID</option>
              {[...new Set(completedPourings.map(p => p.partId))]
                .filter(partId => {
                  const totalPoured = completedPourings
                    .filter(p => p.partId === partId)
                    .reduce((sum, p) => sum + (p.pouredQuantity || 0), 0);
                  const totalKnockedOut = knockoutRecords
                    .filter(k => k.partId === partId)
                    .reduce((sum, k) => sum + ((k.useHarpa ? k.harpaMouldQty : 0) + (k.useHpml ? k.hpmlMouldQty : 0)), 0);
                  return (totalPoured - totalKnockedOut) > 0;
                })
                .map(partId => (
                  <option key={partId} value={partId}>
                    {partId}
                  </option>
                ))}
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="totalPouredQty">Total Poured Qty</label>
            <input
              type="text"
              id="totalPouredQty"
              name="totalPouredQty"
              value={`${formData.totalPouredQty} (${formData.totalPouredQty - ((formData.useHarpa ? formData.harpaMouldQty : 0) + (formData.useHpml ? formData.hpmlMouldQty : 0))})`}
              readOnly
              className="read-only"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="knockoutTime">Time</label>
            <input
              type="datetime-local"
              id="knockoutTime"
              name="knockoutTime"
              value={formData.knockoutTime}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        
        <div className="machine-selection">
          <h4>Select Machines</h4>
          
          <div className="machine-option">
            <input
              type="checkbox"
              id="useHarpa"
              name="useHarpa"
              checked={formData.useHarpa}
              onChange={handleChange}
            />
            <label htmlFor="useHarpa">HARPA</label>
            
            {formData.useHarpa && (
              <div className="form-group">
                <label htmlFor="harpaMouldQty">Mould Qty (Boxes)</label>
                <input
                  type="number"
                  id="harpaMouldQty"
                  name="harpaMouldQty"
                  value={formData.harpaMouldQty}
                  onChange={handleChange}
                  min="0"
                />
              </div>
            )}
          </div>
          
          <div className="machine-option">
            <input
              type="checkbox"
              id="useHpml"
              name="useHpml"
              checked={formData.useHpml}
              onChange={handleChange}
            />
            <label htmlFor="useHpml">HPML</label>
            
            {formData.useHpml && (
              <div className="form-group">
                <label htmlFor="hpmlMouldQty">Mould Qty (Boxes)</label>
                <input
                  type="number"
                  id="hpmlMouldQty"
                  name="hpmlMouldQty"
                  value={formData.hpmlMouldQty}
                  onChange={handleChange}
                  min="0"
                />
              </div>
            )}
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="totalCavityCount">Casting Quantity</label>
            <input
              type="number"
              id="totalCavityCount"
              name="totalCavityCount"
              value={formData.totalCavityCount}
              onChange={(e) => setFormData(prev => ({ ...prev, totalCavityCount: e.target.value === '' ? '' : parseInt(e.target.value, 10) || 0 }))}
              required
            />
          </div>
        </div>
        
        <div className="form-actions">
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Saving...' : 'Submit'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default KnockoutForm;