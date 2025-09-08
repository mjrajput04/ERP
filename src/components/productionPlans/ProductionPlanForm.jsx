import { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';

const ProductionPlanForm = ({ productionPlan, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    id: 0,
    purchaseOrderId: 0,
    partId: '',
    partName: '',
    poNumber: '',
    totalQty: 0,
    planDate: new Date().toISOString().split('T')[0],
    schedules: []
  });

  const [remainingQty, setRemainingQty] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (productionPlan) {
      const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };

      setFormData({
        id: productionPlan.id,
        purchaseOrderId: productionPlan.purchaseOrderId,
        partId: productionPlan.partId,
        partName: productionPlan.partName,
        poNumber: productionPlan.poNumber,
        totalQty: productionPlan.totalQty,
        planDate: formatDate(productionPlan.planDate),
        schedules: productionPlan.schedules.length > 0 ? 
          productionPlan.schedules.map(schedule => ({
            id: schedule.id,
            productionPlanId: schedule.productionPlanId,
            scheduledQty: schedule.scheduledQty,
            productionDate: formatDate(schedule.productionDate)
          })) : 
          [{
            id: 0,
            productionPlanId: productionPlan.id,
            scheduledQty: productionPlan.totalQty,
            productionDate: ""
          }]
      });
    }
  }, [productionPlan]);

  useEffect(() => {
    // Calculate remaining quantity
    const scheduledTotal = formData.schedules.reduce((total, schedule) => total + parseInt(schedule.scheduledQty || 0, 10), 0);
    setRemainingQty(formData.totalQty - scheduledTotal);
  }, [formData.schedules, formData.totalQty]);

  const handleDateChange = (e) => {
    setFormData({
      ...formData,
      planDate: e.target.value
    });
  };

  const handleScheduleChange = (index, field, value) => {
    const updatedSchedules = [...formData.schedules];
    updatedSchedules[index] = {
      ...updatedSchedules[index],
      [field]: field === 'scheduledQty' ? (value === '' ? '' : parseInt(value, 10) || 0) : value
    };
    
    setFormData({
      ...formData,
      schedules: updatedSchedules
    });
  };
  
  const handleSplitQuantity = (index) => {
    if (formData.schedules[index].scheduledQty <= 1) {
      setError('Cannot split quantity less than or equal to 1');
      return;
    }
    
    const currentQty = formData.schedules[index].scheduledQty;
    const halfQty = Math.floor(currentQty / 2);
    
    const updatedSchedules = [...formData.schedules];
    updatedSchedules[index] = {
      ...updatedSchedules[index],
      scheduledQty: halfQty
    };
    
    // No default production date
    const defaultDate = "";
    
    // Add a new schedule with the remaining quantity
    updatedSchedules.splice(index + 1, 0, {
      id: 0,
      productionPlanId: formData.id,
      scheduledQty: currentQty - halfQty,
      productionDate: defaultDate
    });
    
    setFormData({
      ...formData,
      schedules: updatedSchedules
    });
  };

  const addSchedule = () => {
    // Allow adding schedules regardless of remaining quantity
    const defaultQty = remainingQty > 0 ? remainingQty : 0;
    
    setFormData({
      ...formData,
      schedules: [
        ...formData.schedules,
        {
          id: 0,
          productionPlanId: formData.id,
          scheduledQty: defaultQty,
          productionDate: ""
        }
      ]
    });
  };

  const removeSchedule = (index) => {
    if (formData.schedules.length <= 1) {
      setError('At least one production schedule is required');
      return;
    }
    
    const updatedSchedules = [...formData.schedules];
    updatedSchedules.splice(index, 1);
    
    setFormData({
      ...formData,
      schedules: updatedSchedules
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Just submit the form without any quantity validation
    setError(null);
    onSubmit(formData);
  };

  return (
    <div className="modal-overlay">
      <div className="plan-form-modal">
        <div className="modal-header">
          <h3>Edit Production Plan</h3>
          <button className="close-btn" onClick={onCancel}>
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="plan-details">
            <div className="form-row">
              <div className="form-group">
                <label>Part ID:</label>
                <input type="text" value={formData.partId} readOnly className="readonly-field" />
              </div>
              <div className="form-group">
                <label>Part Name:</label>
                <input type="text" value={formData.partName} readOnly className="readonly-field" />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>PO Number:</label>
                <input type="text" value={formData.poNumber} readOnly className="readonly-field" />
              </div>
              <div className="form-group">
                <label>Total Quantity:</label>
                <input type="number" value={formData.totalQty} readOnly className="readonly-field" />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="planDate">Plan Date:</label>
                <input
                  type="date"
                  id="planDate"
                  value={formData.planDate}
                  onChange={handleDateChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Remaining Quantity:</label>
                <input 
                  type="number" 
                  value={remainingQty} 
                  readOnly 
                  className="readonly-field" 
                />
              </div>
            </div>
          </div>
          
          <div className="schedules-section">
            <div className="section-header">
              <h4>Production Schedules</h4>
              <button 
                type="button" 
                className="add-schedule-btn" 
                onClick={addSchedule}
              >
                <Plus size={16} /> Add Schedule
              </button>
            </div>
            
            {formData.schedules.map((schedule, index) => (
              <div key={index} className="schedule-item">
                <div className="form-row">
                  <div className="form-group">
                    <label>Production Date:</label>
                    <input
                      type="date"
                      value={schedule.productionDate}
                      onChange={(e) => handleScheduleChange(index, 'productionDate', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Quantity:</label>
                    <input
                      type="number"
                      value={schedule.scheduledQty}
                      onChange={(e) => handleScheduleChange(index, 'scheduledQty', e.target.value)}
                      required
                    />
                  </div>
                  <div className="schedule-actions">
                    <button
                      type="button"
                      className="split-schedule-btn"
                      onClick={() => handleSplitQuantity(index)}
                      title="Split Quantity"
                    >
                      Split
                    </button>
                    <button
                      type="button"
                      className="remove-schedule-btn"
                      onClick={() => removeSchedule(index)}
                      disabled={formData.schedules.length <= 1}
                      title="Remove Schedule"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {error && <div className="form-error">{error}</div>}
          
          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              Update Production Plan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductionPlanForm;