import { useState, useEffect } from 'react';
import { coreShopService } from '../../services/coreShopService';

const CoreMaterialManager = () => {
  const [materials, setMaterials] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    unit: 'kg',
    stock: 0
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    try {
      const response = await coreShopService.getCoreMaterials();
      setMaterials(response.data);
    } catch (error) {
      console.error('Error fetching materials:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    console.log('Form data being submitted:', formData);

    try {
      if (editingId) {
        console.log('Updating material with ID:', editingId);
        const response = await coreShopService.updateCoreMaterial(editingId, {
          ...formData,
          id: editingId
        });
        console.log('Update response:', response);
      } else {
        console.log('Creating new material');
        const response = await coreShopService.createCoreMaterial(formData);
        console.log('Create response:', response);
      }
      
      await fetchMaterials();
      resetForm();
      alert('Material saved successfully!');
    } catch (error) {
      console.error('Error saving material:', error);
      alert('Error saving material: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (material) => {
    setFormData({
      name: material.name,
      unit: material.unit,
      stock: material.stock
    });
    setEditingId(material.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this material?')) {
      try {
        await coreShopService.deleteCoreMaterial(id);
        fetchMaterials();
      } catch (error) {
        console.error('Error deleting material:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({ name: '', unit: 'kg', stock: 0 });
    setEditingId(null);
  };

  return (
    <div className="core-material-manager">
      <div className="material-form">
        <h3>{editingId ? 'Edit Material' : 'Add New Material'}</h3>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Material Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Unit</label>
            <input
              type="text"
              value="kg"
              disabled
              readOnly
            />
          </div>
          
          <div className="form-group">
            <label>Stock</label>
            <input
              type="number"
              step="0.001"
              value={formData.stock}
              onChange={(e) => setFormData({...formData, stock: e.target.value === '' ? '' : parseFloat(e.target.value) || 0})}
              required
            />
          </div>
          
          <div className="form-actions">
            <button type="submit" disabled={loading}>
              {loading ? 'Saving...' : (editingId ? 'Update' : 'Add')} Material
            </button>
            {editingId && (
              <button type="button" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="materials-table">
        <h3>Materials Inventory</h3>
        <table>
          <thead>
            <tr>
              <th>Material Name</th>
              <th>Unit</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {materials.map(material => (
              <tr key={material.id}>
                <td>{material.name}</td>
                <td>{material.unit}</td>
                <td style={{ color: material.stock < 0 ? 'red' : 'inherit' }}>{material.stock}</td>
                <td>
                  <button onClick={() => handleEdit(material)}>Edit</button>
                  <button onClick={() => handleDelete(material.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CoreMaterialManager;