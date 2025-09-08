import React, { useState, useEffect } from 'react';
import { sandPlantService } from '../../services/sandPlantService';

const SandPlantMaterialManager = () => {
  const [materials, setMaterials] = useState([]);
  const [formData, setFormData] = useState({ id: 0, name: '', unit: 'kg', stock: 0 });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadMaterials();
  }, []);

  const loadMaterials = async () => {
    try {
      setLoading(true);
      const response = await sandPlantService.getMaterials();
      setMaterials(response.data);
    } catch (error) {
      console.error('Error loading materials:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await sandPlantService.updateMaterial(formData.id, formData);
      } else {
        await sandPlantService.createMaterial(formData);
      }
      setFormData({ id: 0, name: '', unit: 'kg', stock: 0 });
      setIsEditing(false);
      loadMaterials();
    } catch (error) {
      console.error('Error saving material:', error);
    }
  };

  const handleEdit = (material) => {
    setFormData(material);
    setIsEditing(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this material?')) {
      try {
        await sandPlantService.deleteMaterial(id);
        loadMaterials();
      } catch (error) {
        console.error('Error deleting material:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({ id: 0, name: '', unit: 'kg', stock: 0 });
    setIsEditing(false);
  };

  if (loading) return <div className="loading">Loading materials...</div>;

  return (
    <div className="sand-plant-material-manager">
      <div className="material-form">
        <h3>{isEditing ? 'Edit Material' : 'Add New Material'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Material Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Unit</label>
            <input
              type="text"
              value={formData.unit}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Stock (kg)</label>
            <input
              type="number"
              step="0.001"
              value={formData.stock}
              onChange={(e) => setFormData({ ...formData, stock: e.target.value === '' ? '' : parseFloat(e.target.value) || 0 })}
              required
            />
          </div>
          <div className="form-actions">
            <button type="submit">{isEditing ? 'Update' : 'Add'} Material</button>
            {isEditing && (
              <button type="button" onClick={resetForm}>Cancel</button>
            )}
          </div>
        </form>
      </div>

      <div className="materials-table">
        <h3>Materials List</h3>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Unit</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {materials.map((material) => (
              <tr key={material.id}>
                <td>{material.name}</td>
                <td>{material.unit}</td>
                <td style={{ color: material.stock < 0 ? 'red' : 'inherit' }}>{material.stock.toFixed(3)}</td>
                <td>
                  <button onClick={() => handleEdit(material)}>Edit</button>
                  <button onClick={() => handleDelete(material.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {materials.length === 0 && !loading && (
              <tr>
                <td colSpan="4" style={{textAlign: 'center', padding: '20px', fontStyle: 'italic'}}>No materials found. Add your first material!</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SandPlantMaterialManager;