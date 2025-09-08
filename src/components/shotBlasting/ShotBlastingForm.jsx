import React, { useState, useEffect } from 'react';
import shotBlastingService from '../../services/shotBlastingService';
import './ShotBlasting.css';

const ShotBlastingForm = ({ onShotBlastingAdded, editingRecord }) => {
  const [formData, setFormData] = useState({
    partId: '',
    partName: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5),
    operatorName: '',
    pcsNos: 0,
    durationTime: ''
  });
  
  const [knockoutData, setKnockoutData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchKnockoutData = async () => {
      try {
        setLoading(true);
        const data = await shotBlastingService.getKnockoutData();
        console.log('Knockout data structure:', data[0]); // Log first item to see structure
        setKnockoutData(data);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch knockout data');
        setLoading(false);
        console.error('Error fetching knockout data:', err);
      }
    };

    fetchKnockoutData();
  }, []);

  // If editing an existing record, populate the form
  useEffect(() => {
    if (editingRecord) {
      const timeString = new Date(editingRecord.time).toTimeString().slice(0, 5);
      const dateString = new Date(editingRecord.date).toISOString().split('T')[0];
      
      // Format duration time as HH:MM
      const durationTimeFormatted = typeof editingRecord.durationTime === 'object' ?
        `${Math.floor(editingRecord.durationTime.totalHours || 0).toString().padStart(2, '0')}:${(editingRecord.durationTime.minutes || 0).toString().padStart(2, '0')}` :
        editingRecord.durationTime || '';
      
      setFormData({
        partId: editingRecord.partId,
        partName: editingRecord.partName || '',
        date: dateString,
        time: timeString,
        operatorName: editingRecord.operatorName,
        pcsNos: editingRecord.pcsNos,
        durationTime: durationTimeFormatted
      });
    }
  }, [editingRecord]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'partId') {
      // Find the selected part ID in knockout data
      const selectedPartData = knockoutData.find(item => item.partId === value);
      
      if (selectedPartData) {
        setFormData(prev => ({
          ...prev,
          partId: value,
          partName: selectedPartData.partName || '',
          pcsNos: selectedPartData.totalCavityCount || 0
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          partId: value,
          partName: '',
          pcsNos: 0
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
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
    
    if (!formData.operatorName) {
      setError('Operator Name is required');
      setLoading(false);
      return;
    }
    
    if (formData.pcsNos <= 0) {
      setError('PCS/NOS must be greater than 0');
      setLoading(false);
      return;
    }
    
    if (!formData.durationTime) {
      setError('Duration Time is required');
      setLoading(false);
      return;
    }
    
    // Clear any previous errors
    setError(null);
    
    try {
      // Format the data for API - avoid timezone conversion
      const dateTime = new Date(`${formData.date}T${formData.time}:00`);
      const timeWithoutTimezone = new Date(dateTime.getTime() - (dateTime.getTimezoneOffset() * 60000));
      
      const shotBlastingData = {
        partId: formData.partId,
        partName: formData.partName,
        date: new Date(formData.date).toISOString(),
        time: timeWithoutTimezone.toISOString(),
        operatorName: formData.operatorName,
        pcsNos: parseInt(formData.pcsNos, 10),
        durationTime: formData.durationTime
      };
      
      console.log('Submitting data to API:', shotBlastingData);
      
      if (editingRecord) {
        // Update existing record
        await shotBlastingService.updateShotBlasting(editingRecord.id, shotBlastingData);
        alert('Shot Blasting record updated successfully!');
      } else {
        // Create new record
        await shotBlastingService.createShotBlasting(shotBlastingData);
        alert('Shot Blasting record created successfully!');
      }
      
      // Reset form
      setFormData({
        partId: '',
        partName: '',
        date: new Date().toISOString().split('T')[0],
        time: new Date().toTimeString().slice(0, 5),
        operatorName: '',
        pcsNos: 0,
        durationTime: ''
      });
      
      // Notify parent component
      onShotBlastingAdded();
    } catch (err) {
      let errorMessage = editingRecord 
        ? 'Failed to update Shot Blasting record' 
        : 'Failed to create Shot Blasting record';
      
      // Try to extract a more specific error message from the response
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'string') {
          errorMessage = err.response.data;
        } else if (err.response.data.message) {
          errorMessage = err.response.data.message;
        }
      }
      
      setError(errorMessage);
      console.error('Error with Shot Blasting record:', err);
      console.error('Response data:', err.response?.data);
      console.error('Full error details:', JSON.stringify(err.response, null, 2));
      
      // Show error alert
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Get all available part IDs from knockout data
  const availablePartIds = [...new Set(knockoutData.map(item => item.partId))];

  if (loading && !editingRecord) {
    return <div className="loading">Loading knockout data...</div>;
  }

  return (
    <div className="shot-blasting-form">
      <h3>{editingRecord ? 'Edit Shot Blasting Entry' : 'Add Shot Blasting Entry'}</h3>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <form onSubmit={handleSubmit}>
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
            <label htmlFor="time">Time</label>
            <input
              type="time"
              id="time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              required
            />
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
            <label htmlFor="pcsNos">PCS / NOS</label>
            <input
              type="number"
              id="pcsNos"
              name="pcsNos"
              value={formData.pcsNos}
              onChange={handleChange}
              min="1"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="durationTime">Duration Time</label>
            <input
              type="text"
              id="durationTime"
              name="durationTime"
              value={formData.durationTime}
              onChange={handleChange}
              placeholder="Enter duration time"
              required
            />
          </div>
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

export default ShotBlastingForm;