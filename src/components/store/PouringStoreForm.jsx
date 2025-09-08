import { useState, useEffect } from 'react';

const PouringStoreForm = ({ item, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    streamInculant: '',
    unit: 'kg',
    stock: 0.000
  });

  useEffect(() => {
    if (item) {
      setFormData({
        id: item.id,
        streamInculant: item.streamInculant,
        unit: item.unit,
        stock: item.stock
      });
    }
  }, [item]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'stock' ? parseFloat(value) : value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="store-form">
      <div className="form-group">
        <label htmlFor="streamInculant">Name</label>
        <input
          type="text"
          id="streamInculant"
          name="streamInculant"
          value={formData.streamInculant}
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
          value="kg"
          disabled
          readOnly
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
          required
        />
      </div>
      
      <div className="form-actions">
        <button type="submit" className="submit-btn">
          {item ? 'Update' : 'Add'} Item
        </button>
        <button type="button" className="cancel-btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
};

export default PouringStoreForm;