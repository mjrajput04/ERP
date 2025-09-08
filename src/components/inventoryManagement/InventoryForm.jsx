import React, { useState, useEffect } from 'react';
import { materialService } from '../../services/materialService';
import { inventoryMaterialService } from '../../services/inventoryMaterialService';

const InventoryForm = ({ onMaterialAdded, editingRecord }) => {
  const [formData, setFormData] = useState({
    materialName: '',
    unit: '',
    stock: '0',
    partyName: '',
    date: new Date().toISOString().split('T')[0],
    invoice: '',
    rate: '',
    status: 'ok',
    contactDetails: ''
  });

  useEffect(() => {
    if (editingRecord) {
      setFormData({
        materialName: editingRecord.materialName,
        unit: editingRecord.unit,
        stock: editingRecord.stock,
        partyName: editingRecord.partyName,
        date: new Date(editingRecord.date).toISOString().split('T')[0],
        invoice: editingRecord.invoice,
        rate: editingRecord.rate,
        status: editingRecord.status,
        contactDetails: editingRecord.contactDetails
      });
    }
  }, [editingRecord]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingRecord) {
        // Update existing record in database
        const materialData = {
          Id: editingRecord.id,
          MaterialName: formData.materialName,
          Unit: formData.unit,
          Stock: formData.stock,
          PartyName: formData.partyName,
          Date: new Date(formData.date).toISOString(),
          Invoice: formData.invoice || null,
          Rate: parseFloat(formData.rate) || 0,
          Status: formData.status,
          ContactDetails: formData.contactDetails || null
        };
        console.log('Sending update data:', materialData);
        await inventoryMaterialService.update(editingRecord.id, materialData);
      
      // Update in store module only if status is 'ok'
      if (formData.status === 'ok') {
        try {
          const materials = await materialService.getAll();
          const existingMaterial = materials.data.find(m => m.name.toLowerCase() === editingRecord.materialName.toLowerCase());
          if (existingMaterial) {
            const stockDifference = parseFloat(formData.stock) - parseFloat(editingRecord.stock);
            const newStock = parseFloat(existingMaterial.stock) + stockDifference;
            await materialService.update(existingMaterial.id, {
              name: formData.materialName,
              unit: formData.unit,
              stock: newStock,
              usedFor: existingMaterial.usedFor || JSON.stringify([])
            });
          }
        } catch (error) {
          console.error('Failed to update material in store:', error);
        }
      } else if (editingRecord.status === 'ok' && formData.status === 'reject') {
        // Remove from store if changing from ok to reject
        try {
          const materials = await materialService.getAll();
          const existingMaterial = materials.data.find(m => m.name.toLowerCase() === editingRecord.materialName.toLowerCase());
          if (existingMaterial) {
            const newStock = parseFloat(existingMaterial.stock) - parseFloat(editingRecord.stock);
            if (newStock <= 0) {
              await materialService.delete(existingMaterial.id);
            } else {
              await materialService.update(existingMaterial.id, {
                name: formData.materialName,
                unit: formData.unit,
                stock: newStock,
                usedFor: existingMaterial.usedFor || JSON.stringify([])
              });
            }
          }
        } catch (error) {
          console.error('Failed to remove material from store:', error);
        }
      }
      
        alert('Material updated successfully!');
      } else {
        // Add new record to database
        const materialData = {
          MaterialName: formData.materialName,
          Unit: formData.unit,
          Stock: formData.stock,
          PartyName: formData.partyName,
          Date: new Date(formData.date).toISOString(),
          Invoice: formData.invoice || null,
          Rate: parseFloat(formData.rate) || 0,
          Status: formData.status,
          ContactDetails: formData.contactDetails || null
        };
        console.log('Sending data:', materialData);
        await inventoryMaterialService.create(materialData);
      
      // Only add to store module if status is 'ok'
      if (formData.status === 'ok') {
        try {
          const materials = await materialService.getAll();
          const existingMaterial = materials.data.find(m => m.name.toLowerCase() === formData.materialName.toLowerCase());
          
          if (existingMaterial) {
            // Merge stock with existing material
            const oldStock = parseFloat(existingMaterial.stock);
            const addStock = parseFloat(formData.stock);
            const newStock = oldStock + addStock;
            
            await materialService.update(existingMaterial.id, {
              id: existingMaterial.id,
              name: formData.materialName,
              unit: formData.unit,
              stock: Number(newStock.toFixed(3)),
              usedFor: existingMaterial.usedFor || '[]'
            });
          } else {
            // Create new material
            await materialService.create({
              name: formData.materialName,
              unit: formData.unit,
              stock: Number(parseFloat(formData.stock).toFixed(3)),
              usedFor: '[]'
            });
          }
        } catch (error) {
          console.error('Failed to add material to store:', error);
        }
      }
        
        alert('Material added successfully!');
      }
    } catch (error) {
      console.error('Error saving material:', error);
      console.error('Error response:', error.response?.data);
      console.error('Validation errors:', error.response?.data?.errors);
      alert('Error saving material: ' + (error.response?.data?.message || error.message));
      return;
    }

    // Reset form
    setFormData({
      materialName: '',
      unit: '',
      stock: '0',
      partyName: '',
      date: new Date().toISOString().split('T')[0],
      invoice: '',
      rate: '',
      status: 'ok',
      contactDetails: ''
    });

    onMaterialAdded();
  };

  return (
    <div className="inventory-form">
      <h3>{editingRecord ? 'Edit Material' : 'Add New Material'}</h3>
      
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="materialName">Material Name</label>
            <input
              type="text"
              id="materialName"
              name="materialName"
              value={formData.materialName}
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
              placeholder="1000"
              required
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="partyName">Party Name</label>
            <input
              type="text"
              id="partyName"
              name="partyName"
              value={formData.partyName}
              onChange={handleChange}
              required
            />
          </div>
          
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
            <label htmlFor="invoice">Invoice</label>
            <input
              type="text"
              id="invoice"
              name="invoice"
              value={formData.invoice}
              onChange={handleChange}
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="rate">Rate</label>
            <input
              type="number"
              id="rate"
              name="rate"
              value={formData.rate}
              onChange={handleChange}
              step="0.01"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              required
            >
              <option value="ok">OK</option>
              <option value="reject">Reject</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="contactDetails">Contact Details</label>
            <input
              type="text"
              id="contactDetails"
              name="contactDetails"
              value={formData.contactDetails}
              onChange={handleChange}
            />
          </div>
        </div>
        
        <div className="form-actions">
          <button type="submit" className="submit-btn">
            {editingRecord ? 'Update' : 'Add'} Material
          </button>
        </div>
      </form>
    </div>
  );
};

export default InventoryForm;