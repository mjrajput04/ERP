import { useState, useEffect } from 'react';
import { coreShopService } from '../../services/coreShopService';
import { materialService } from '../../services/materialService';

const CoreComponentForm = () => {
  const [coreName, setCoreName] = useState('');
  const [coreType, setCoreType] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [materials, setMaterials] = useState([{ materialId: '', weightPerCore: 0.000 }]);
  const [availableMaterials, setAvailableMaterials] = useState([]);
  const [coresList, setCoresList] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAvailableMaterials();
    fetchCoresList();
  }, []);

  const fetchAvailableMaterials = async () => {
    try {
      const response = await materialService.getAll('', 'CORE');
      setAvailableMaterials(response.data);
    } catch (error) {
      console.error('Error fetching materials:', error);
    }
  };

  const fetchCoresList = async () => {
    try {
      const response = await coreShopService.getCoreComponents();
      setCoresList(response.data || []);
    } catch (error) {
      console.error('Error fetching cores list:', error);
      setCoresList([]);
    }
  };

  const handleDeleteCore = async (id) => {
    if (window.confirm('Are you sure you want to delete this core?')) {
      try {
        console.log('Deleting core with ID:', id);
        await coreShopService.deleteCoreComponent(id);
        fetchCoresList();
      } catch (error) {
        console.error('Error deleting core:', error);
        console.error('Error details:', error.response);
        alert('Error deleting core: ' + (error.response?.status || error.message));
      }
    }
  };

  const addMaterial = () => {
    setMaterials([...materials, { materialId: '', weightPerCore: 0.000 }]);
  };

  const removeMaterial = (index) => {
    setMaterials(materials.filter((_, i) => i !== index));
  };

  const updateMaterial = (index, field, value) => {
    const updated = materials.map((material, i) => 
      i === index ? { ...material, [field]: value } : material
    );
    setMaterials(updated);
  };

  const getTotalWeightPerCore = () => {
    return materials.reduce((sum, material) => sum + parseFloat(material.weightPerCore || 0), 0).toFixed(3);
  };

  const getTotalMaterialNeeded = () => {
    const weightPerCore = parseFloat(getTotalWeightPerCore());
    return (weightPerCore * quantity).toFixed(3);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        coreName,
        coreType,
        quantity: parseInt(quantity),
        materials: materials
          .filter(m => m.materialId && m.weightPerCore > 0)
          .map(m => ({
            materialId: parseInt(m.materialId),
            weightPerCore: parseFloat(m.weightPerCore)
          }))
      };

      console.log('Creating core with payload:', payload);
      await coreShopService.createCoreComponent(payload);
      
      // Reset form
      setCoreName('');
      setCoreType('');
      setQuantity(1);
      setMaterials([{ materialId: '', weightPerCore: 0.000 }]);
      fetchCoresList();
      
      alert('Core component created successfully!');
    } catch (error) {
      console.error('Error creating core component:', error);
      alert('Error creating core component');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="core-component-form">
      <h3>Create New Core</h3>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Core Name</label>
          <input
            type="text"
            value={coreName}
            onChange={(e) => setCoreName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Core Type</label>
          <input
            type="text"
            value={coreType}
            onChange={(e) => setCoreType(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Quantity</label>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />
        </div>

        <div className="materials-section">
          <h4>Required Materials</h4>
          
          {materials.map((material, index) => (
            <div key={index} className="material-row">
              <select
                value={material.materialId}
                onChange={(e) => updateMaterial(index, 'materialId', e.target.value)}
                required
              >
                <option value="">Select Material</option>
                {availableMaterials.map(mat => (
                  <option key={mat.id} value={mat.id}>
                    {mat.name}
                  </option>
                ))}
              </select>
              
              <input
                type="number"
                step="0.001"
                min="0"
                value={material.weightPerCore}
                onChange={(e) => updateMaterial(index, 'weightPerCore', e.target.value)}
                placeholder="Weight per core (kg)"
                required
              />
              <span>kg</span>
              
              {materials.length > 1 && (
                <button type="button" onClick={() => removeMaterial(index)}>
                  Remove
                </button>
              )}
            </div>
          ))}
          
          <button type="button" onClick={addMaterial} className="add-material-btn">
            + Add Material
          </button>
          
          <div className="totals">
            <div><strong>Weight per Core: {getTotalWeightPerCore()} kg</strong></div>
            <div><strong>Total Material Needed: {getTotalMaterialNeeded()} kg</strong></div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Core'}
          </button>
        </div>
      </form>

      <div className="cores-list">
        <h3>Created Cores</h3>
        {coresList.length === 0 ? (
          <div className="no-cores">No cores created yet</div>
        ) : (
          <table className="cores-table">
            <thead>
              <tr>
                <th>Core Name</th>
                <th>Core Type</th>
                <th>Quantity</th>
                <th>Created At</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {coresList.map((coreGroup) => 
                coreGroup.types.map((type, index) => (
                  <tr key={type.id}>
                    {index === 0 ? (
                      <td rowSpan={coreGroup.types.length} className="core-name-cell">{coreGroup.coreName}</td>
                    ) : null}
                    <td>{type.coreType || '-'}</td>
                    <td>{type.quantity}</td>
                    <td>{new Date(type.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button 
                        className="delete-btn" 
                        onClick={() => handleDeleteCore(type.id)}
                        title="Delete Core"
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      <style jsx>{`
        .cores-list {
          margin-top: 30px;
        }
        .cores-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 15px;
        }
        .cores-table th,
        .cores-table td {
          padding: 12px;
          text-align: left;
          border-bottom: 1px solid #dee2e6;
        }
        .core-name-cell {
          vertical-align: middle;
          text-align: center;
          font-weight: bold;
        }
        .cores-table th {
          background-color: #f8f9fa;
          font-weight: bold;
        }
        .cores-table tr:hover {
          background-color: #f8f9fa;
        }
        .delete-btn {
          background: #dc3545;
          color: white;
          border: none;
          border-radius: 4px;
          width: 30px;
          height: 30px;
          font-size: 16px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .delete-btn:hover {
          background: #c82333;
        }
        .no-cores {
          text-align: center;
          color: #6c757d;
          padding: 40px;
          font-style: italic;
        }
      `}</style>
    </div>
  );
};

export default CoreComponentForm;