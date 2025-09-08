import { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { materialService } from '../../services/materialService';

const MetalMaterialSetForm = ({ materialSet, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    materials: [{ materialId: '', materialName: '' }]
  });
  const [availableMaterials, setAvailableMaterials] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadMaterials();
    if (materialSet) {
      setFormData({
        id: materialSet.id,
        name: materialSet.name,
        materials: materialSet.materials.length > 0 ? materialSet.materials : [{ materialId: '', materialName: '' }]
      });
    }
  }, [materialSet]);

  const loadMaterials = async () => {
    try {
      const response = await materialService.getAll('', 'MELTING');
      setAvailableMaterials(response.data);
    } catch (error) {
      console.error('Error loading materials:', error);
    }
  };

  const addMaterial = () => {
    setFormData({
      ...formData,
      materials: [...formData.materials, { materialId: '', materialName: '' }]
    });
  };

  const removeMaterial = (index) => {
    if (formData.materials.length > 1) {
      setFormData({
        ...formData,
        materials: formData.materials.filter((_, i) => i !== index)
      });
    }
  };

  const updateMaterial = (index, field, value) => {
    const materials = [...formData.materials];
    
    if (field === 'materialId') {
      const selectedMaterial = availableMaterials.find(m => m.id.toString() === value);
      materials[index] = {
        ...materials[index],
        materialId: value ? parseInt(value) : '',
        materialName: selectedMaterial ? selectedMaterial.name : ''
      };
    } else {
      materials[index][field] = value;
    }
    
    setFormData({
      ...formData,
      materials: materials
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Filter out empty materials
    const filteredData = {
      ...formData,
      materials: formData.materials.filter(m => m.materialId)
    };
    
    try {
      await onSubmit(filteredData);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="metal-material-set-form">
      <div className="form-header">
        <h2>{materialSet ? 'Edit' : 'Add'} Material Set</h2>
        <button className="close-btn" onClick={onCancel}>
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Set Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </div>

        <div className="material-section">
          <h4>Select Materials</h4>
          {formData.materials.map((material, index) => (
            <div key={index} className="material-row">
              <select
                value={material.materialId}
                onChange={(e) => updateMaterial(index, 'materialId', e.target.value)}
                required
              >
                <option value="">Select Material</option>
                {availableMaterials.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => removeMaterial(index)}
                disabled={formData.materials.length === 1}
                className="remove-btn"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addMaterial}
            className="add-material-btn"
          >
            <Plus size={16} /> Add Material
          </button>
        </div>

        <div className="form-actions">
          <button type="submit" disabled={loading}>
            {loading ? 'Saving...' : (materialSet ? 'Update' : 'Create')} Set
          </button>
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default MetalMaterialSetForm;