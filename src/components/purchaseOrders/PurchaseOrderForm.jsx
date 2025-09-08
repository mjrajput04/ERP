import { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import axios from 'axios';
import purchaseOrderService from '../../services/purchaseOrderService';

const PurchaseOrderForm = ({ purchaseOrder, onSubmit, onCancel }) => {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    poNumber: '',
    customerId: '',
    deliveryDate: new Date().toISOString().split('T')[0],
    items: [
      {
        partId: '',
        partName: '',
        quantity: 1
      }
    ]
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [customersResponse, productsResponse] = await Promise.all([
          axios.get('http://69.62.80.180:5001/api/customer'),
          axios.get('http://69.62.80.180:5001/api/product')
        ]);
        
        setCustomers(customersResponse.data);
        setProducts(productsResponse.data);
        setError(null);
      } catch (err) {
        setError('Failed to fetch data');
        console.error('Error fetching form data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (purchaseOrder) {
      setFormData({
        poNumber: purchaseOrder.poNumber,
        customerId: purchaseOrder.customerId,
        deliveryDate: new Date(purchaseOrder.deliveryDate).toISOString().split('T')[0],
        items: purchaseOrder.items.map(item => ({
          id: item.id,
          partId: item.partId,
          partName: item.partName,
          quantity: item.orderedQuantity || item.quantity || 1
        }))
      });
    }
  }, [purchaseOrder]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleItemChange = (index, e) => {
    const { name, value } = e.target;
    const updatedItems = [...formData.items];
    
    if (name === 'partId') {
      const selectedProduct = products.find(p => p.partId === value);
      updatedItems[index] = {
        ...updatedItems[index],
        partId: value,
        partName: selectedProduct ? selectedProduct.partName : ''
      };
    } else {
      updatedItems[index] = {
        ...updatedItems[index],
        [name]: name === 'quantity' ? (value === '' ? '' : Math.max(1, parseInt(value, 10) || 1)) : value
      };
    }
    
    setFormData({
      ...formData,
      items: updatedItems
    });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [
        ...formData.items,
        {
          partId: '',
          partName: '',
          quantity: 1
        }
      ]
    });
  };

  const removeItem = (index) => {
    if (formData.items.length > 1) {
      const updatedItems = [...formData.items];
      updatedItems.splice(index, 1);
      setFormData({
        ...formData,
        items: updatedItems
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form data
    if (!formData.poNumber.trim()) {
      alert('PO Number is required');
      return;
    }
    
    if (!formData.customerId) {
      alert('Please select a customer');
      return;
    }
    
    // Check for duplicate PO number
    try {
      const response = await axios.get(`http://69.62.80.180:5001/api/purchaseorder`);
      const existingPOs = response.data;
      
      const duplicate = existingPOs.find(po => 
        po.poNumber === formData.poNumber.trim() && 
        (!purchaseOrder || po.id !== purchaseOrder.id)
      );
      
      if (duplicate) {
        alert(`PO Number '${formData.poNumber}' already exists. Please use a different PO Number.`);
        return;
      }
    } catch (err) {
      console.error('Error checking for duplicate PO:', err);
    }
    
    // Check if all items have valid data
    const invalidItem = formData.items.find(item => 
      !item.partId || !item.partName || !item.quantity || item.quantity < 1
    );
    
    if (invalidItem) {
      alert('Please fill in all item fields with valid values');
      return;
    }
    
    // Format the data properly for the API
    const submitData = {
      poNumber: formData.poNumber.trim(),
      customerId: parseInt(formData.customerId, 10),
      deliveryDate: new Date(formData.deliveryDate).toISOString(),
      items: formData.items.map(item => ({
        partId: item.partId,
        partName: item.partName,
        quantity: parseInt(item.quantity, 10)
      }))
    };

    if (purchaseOrder) {
      submitData.id = purchaseOrder.id;
    }
    
    console.log('Form submit data:', submitData);
    onSubmit(submitData);
  };

  if (loading) {
    return <div className="loading">Loading form data...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="modal-overlay">
      <div className="po-form-modal">
        <div className="modal-header">
          <h3>{purchaseOrder ? 'Edit Purchase Order' : 'Add New Purchase Order'}</h3>
          <button className="close-btn" onClick={onCancel}>
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="poNumber">PO Number</label>
            <input
              type="text"
              id="poNumber"
              name="poNumber"
              value={formData.poNumber}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="customerId">Customer</label>
            <select
              id="customerId"
              name="customerId"
              value={formData.customerId}
              onChange={handleChange}
              required
            >
              <option value="">Select a customer</option>
              {customers.map(customer => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="deliveryDate">Delivery Date</label>
            <input
              type="date"
              id="deliveryDate"
              name="deliveryDate"
              value={formData.deliveryDate}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="items-section">
            <h4>Product Line Items</h4>
            
            {formData.items.map((item, index) => (
              <div key={index} className="item-row">
                <div className="form-group">
                  <label htmlFor={`partId-${index}`}>Part ID</label>
                  <select
                    id={`partId-${index}`}
                    name="partId"
                    value={item.partId}
                    onChange={(e) => handleItemChange(index, e)}
                    required
                  >
                    <option value="">Select a part</option>
                    {products.map(product => (
                      <option key={product.id} value={product.partId}>
                        {product.partId}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label htmlFor={`partName-${index}`}>Part Name</label>
                  <input
                    type="text"
                    id={`partName-${index}`}
                    name="partName"
                    value={item.partName}
                    readOnly
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor={`quantity-${index}`}>QTY</label>
                  <input
                    type="number"
                    id={`quantity-${index}`}
                    name="quantity"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, e)}
                    min="1"
                    required
                  />
                </div>
                
                <button
                  type="button"
                  className="remove-item-btn"
                  onClick={() => removeItem(index)}
                  disabled={formData.items.length <= 1}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            
            <button
              type="button"
              className="add-item-btn"
              onClick={addItem}
            >
              <Plus size={16} /> Add Item
            </button>
          </div>
          
          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              {purchaseOrder ? 'Update' : 'Add'} Purchase Order
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PurchaseOrderForm;