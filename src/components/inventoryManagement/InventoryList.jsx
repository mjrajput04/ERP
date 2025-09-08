import React, { useState, useEffect } from 'react';
import { inventoryMaterialService } from '../../services/inventoryMaterialService';

const InventoryList = ({ onEdit, refreshTrigger }) => {
  const [materials, setMaterials] = useState([]);

  useEffect(() => {
    const loadMaterials = async () => {
      try {
        const response = await inventoryMaterialService.getAll();
        setMaterials(response.data);
      } catch (error) {
        console.error('Error loading materials:', error);
      }
    };

    loadMaterials();
  }, [refreshTrigger]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this material?')) {
      try {
        await inventoryMaterialService.delete(id);
        setMaterials(materials.filter(material => material.id !== id));
        alert('Material deleted successfully!');
      } catch (error) {
        console.error('Error deleting material:', error);
        alert('Error deleting material');
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB');
  };

  if (materials.length === 0) {
    return (
      <div className="inventory-list">
        <h3>Material List</h3>
        <div className="no-records">No materials found</div>
      </div>
    );
  }

  return (
    <div className="inventory-list">
      <h3>Material List</h3>
      
      <table className="inventory-table">
        <thead>
          <tr>
            <th>Material Name</th>
            <th>Unit</th>
            <th>Stock</th>
            <th>Party Name</th>
            <th>Date</th>
            <th>Invoice</th>
            <th>Rate</th>
            <th>Status</th>
            <th>Contact Details</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {materials.map(material => (
            <tr key={material.id}>
              <td>{material.materialName}</td>
              <td>{material.unit}</td>
              <td>{material.stock}</td>
              <td>{material.partyName}</td>
              <td>{formatDate(material.date)}</td>
              <td>{material.invoice}</td>
              <td>{material.rate}</td>
              <td>
                <span className={`status ${material.status}`}>
                  {material.status.toUpperCase()}
                </span>
              </td>
              <td>{material.contactDetails}</td>
              <td className="action-buttons">
                <button 
                  className="delete-btn"
                  onClick={() => handleDelete(material.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InventoryList;