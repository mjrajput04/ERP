import { useState, useEffect } from 'react';

const MaterialForm = ({ material, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    unit: '',
    stock: 0.000,
    usedFor: []
  });

  const usageOptions = ['MELTING', 'POURING', 'SAND PLANT', 'CORE', 'TEMPERATURE TIP'];

  useEffect(() => {
    if (material) {
      setFormData({
        id: material.id,
        name: material.name,
        unit: material.unit,
        stock: material.stock,
        usedFor: material.usedFor ? JSON.parse(material.usedFor) : []
      });
    }
  }, [material]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'stock' ? (value === '' ? '' : parseFloat(value) || 0) : value
    });
  };

  const handleUsageChange = (option) => {
    const newUsedFor = formData.usedFor.includes(option)
      ? formData.usedFor.filter(item => item !== option)
      : [...formData.usedFor, option];
    
    setFormData({ ...formData, usedFor: newUsedFor });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      usedFor: JSON.stringify(formData.usedFor)
    };
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} className="store-form">
      <div className="form-group">
        <label htmlFor="name">Name</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />
      </div>
      
      <div className="form-group">
        <label htmlFor="unit">Unit</label>
        <input
          type="text"
          id="unit"
          name="unit"
          value={formData.unit}
          onChange={handleChange}
          placeholder="e.g., kg, piece, liter"
          required
        />
      </div>
      
      <div className="form-group">
        <label htmlFor="stock">Stock</label>
        <input
          type="number"
          id="stock"
          name="stock"
          value={formData.stock}
          onChange={handleChange}
          step="0.001"
          min="0"
          required
        />
      </div>

      <div className="form-group">
        <label>Used For</label>
        <div className="checkbox-group">
          {usageOptions.map(option => (
            <label key={option} className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.usedFor.includes(option)}
                onChange={() => handleUsageChange(option)}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </div>
      
      <div className="form-actions">
        <button type="submit" className="submit-btn">
          {material ? 'Update' : 'Add'} Material
        </button>
        <button type="button" className="cancel-btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
};

export default MaterialForm;