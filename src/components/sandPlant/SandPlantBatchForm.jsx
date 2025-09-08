import React, { useState, useEffect } from 'react';
import { sandPlantService } from '../../services/sandPlantService';
import { materialService } from '../../services/materialService';
import { sandMaterialSetAPI } from '../../services/sandMaterialSetService';

const SandPlantBatchForm = ({ batchToEdit, onSave, onCancel }) => {
  const [materials, setMaterials] = useState([]);
  const [sandSets, setSandSets] = useState([]);
  const [selectedSetId1, setSelectedSetId1] = useState('');
  const [selectedSetId2, setSelectedSetId2] = useState('');
  const [isFromSet1, setIsFromSet1] = useState(false);
  const [isFromSet2, setIsFromSet2] = useState(false);
  const [setMaterialsCount1, setSetMaterialsCount1] = useState(0);
  const [setMaterialsCount2, setSetMaterialsCount2] = useState(0);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    shift: '',
    operatorName: '',
    selectedMixer1: '',
    mixerValue1: 0,
    selectedMixer2: '',
    mixerValue2: 0,
    multiplier1: 0,
    multiplier2: 0,
    materials1: [{ materialId: '', quantity: 0 }],
    materials2: [{ materialId: '', quantity: 0 }]
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadMaterials();
    loadSandSets();
    if (batchToEdit) {
      setFormData({
        date: batchToEdit.date.split('T')[0],
        shift: batchToEdit.shift,
        operatorName: batchToEdit.operatorName,
        selectedMixer1: batchToEdit.multiplier1 > 0 ? 'mixer1' : '',
        mixerValue1: batchToEdit.multiplier1 || 0,
        selectedMixer2: batchToEdit.multiplier2 > 0 ? 'mixer2' : '',
        mixerValue2: batchToEdit.multiplier2 || 0,
        multiplier1: batchToEdit.multiplier1,
        multiplier2: batchToEdit.multiplier2,
        materials1: batchToEdit.materials?.map(m => ({ materialId: m.materialId, quantity: m.quantity })) || [{ materialId: '', quantity: 0 }],
        materials2: [{ materialId: '', quantity: 0 }]
      });
    }
  }, [batchToEdit]);

  const loadMaterials = async () => {
    try {
      const response = await materialService.getAll('', 'SAND PLANT');
      setMaterials(response.data);
    } catch (error) {
      console.error('Error loading materials:', error);
    }
  };

  const loadSandSets = async () => {
    try {
      console.log('Loading sand sets...');
      const response = await sandMaterialSetAPI.getAll();
      console.log('Sand sets response:', response.data);
      setSandSets(response.data);
    } catch (error) {
      console.error('Error loading sand sets:', error);
    }
  };

  const handleSetSelection = async (setId, mixerType) => {
    const setSelectedSetId = mixerType === 1 ? setSelectedSetId1 : setSelectedSetId2;
    const setIsFromSet = mixerType === 1 ? setIsFromSet1 : setIsFromSet2;
    const setSetMaterialsCount = mixerType === 1 ? setSetMaterialsCount1 : setSetMaterialsCount2;
    
    if (mixerType === 1) {
      setSelectedSetId1(setId);
    } else {
      setSelectedSetId2(setId);
    }
    
    if (setId) {
      try {
        const response = await sandMaterialSetAPI.getById(setId);
        const setData = response.data;
        
        const setMaterials = setData.materials.map(material => ({
          materialId: material.materialId,
          quantity: 0
        }));
        
        const materialsKey = `materials${mixerType}`;
        setFormData({
          ...formData,
          [materialsKey]: setMaterials
        });
        
        if (mixerType === 1) {
          setIsFromSet1(true);
          setSetMaterialsCount1(setMaterials.length);
        } else {
          setIsFromSet2(true);
          setSetMaterialsCount2(setMaterials.length);
        }
      } catch (error) {
        console.error('Error loading set materials:', error);
      }
    } else {
      if (mixerType === 1) {
        setIsFromSet1(false);
        setSetMaterialsCount1(0);
      } else {
        setIsFromSet2(false);
        setSetMaterialsCount2(0);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      // Validate form data
      if (!formData.shift.trim()) {
        alert('Shift is required');
        setLoading(false);
        return;
      }
      
      if (!formData.operatorName.trim()) {
        alert('Operator name is required');
        setLoading(false);
        return;
      }
      
      // Validate materials before submission
      const validMaterials1 = formData.materials1.filter(m => m.materialId && m.quantity > 0);
      const validMaterials2 = formData.materials2.filter(m => m.materialId && m.quantity > 0);
      
      const hasMixer1 = formData.selectedMixer1 === 'mixer1' && validMaterials1.length > 0;
      const hasMixer2 = formData.selectedMixer2 === 'mixer2' && validMaterials2.length > 0;
      
      if (!hasMixer1 && !hasMixer2) {
        alert('Please select at least one mixer with materials');
        setLoading(false);
        return;
      }
      
      const batches = [];
      
      // Create batch for Mixer 1 if selected and has materials
      if (hasMixer1) {
        const processedMaterials1 = validMaterials1.map(m => ({
          materialId: parseInt(m.materialId, 10),
          quantity: parseFloat(m.quantity)
        }));
        
        batches.push({
          date: new Date(formData.date).toISOString(),
          shift: formData.shift.trim(),
          operatorName: formData.operatorName.trim(),
          multiplier1: parseFloat(formData.mixerValue1) || 0,
          multiplier2: 0,
          materials: processedMaterials1
        });
      }
      
      // Create batch for Mixer 2 if selected and has materials
      if (hasMixer2) {
        const processedMaterials2 = validMaterials2.map(m => ({
          materialId: parseInt(m.materialId, 10),
          quantity: parseFloat(m.quantity)
        }));
        
        batches.push({
          date: new Date(formData.date).toISOString(),
          shift: formData.shift.trim(),
          operatorName: formData.operatorName.trim(),
          multiplier1: 0,
          multiplier2: parseFloat(formData.mixerValue2) || 0,
          materials: processedMaterials2
        });
      }

      if (batchToEdit) {
        // For editing, update the existing batch with combined data
        const allValidMaterials = [...validMaterials1, ...validMaterials2];
        const processedMaterials = allValidMaterials.map(m => ({
          materialId: parseInt(m.materialId, 10),
          quantity: parseFloat(m.quantity)
        }));
        
        const batchData = {
          date: new Date(formData.date).toISOString(),
          shift: formData.shift.trim(),
          operatorName: formData.operatorName.trim(),
          multiplier1: formData.selectedMixer1 === 'mixer1' ? parseFloat(formData.mixerValue1) || 0 : 0,
          multiplier2: formData.selectedMixer2 === 'mixer2' ? parseFloat(formData.mixerValue2) || 0 : 0,
          materials: processedMaterials
        };
        
        await sandPlantService.updateBatch(batchToEdit.id, batchData);
        if (onSave) onSave();
      } else {
        // Create separate batches for each mixer
        for (const batchData of batches) {
          await sandPlantService.createBatch(batchData);
        }
        
        if (onSave) {
          onSave();
        } else {
          // Reset form after successful creation
          setFormData({
            date: new Date().toISOString().split('T')[0],
            shift: '',
            operatorName: '',
            selectedMixer1: '',
            mixerValue1: 0,
            selectedMixer2: '',
            mixerValue2: 0,
            multiplier1: 0,
            multiplier2: 0,
            materials1: [{ materialId: '', quantity: 0 }],
            materials2: [{ materialId: '', quantity: 0 }]
          });
          const batchCount = batches.length;
          alert(`${batchCount} batch${batchCount > 1 ? 'es' : ''} created successfully!`);
        }
      }
    } catch (error) {
      console.error('Error saving batch:', error);
      console.log('Error details:', error.response?.data);
      alert(`Error: ${typeof error.response?.data === 'string' ? error.response.data : JSON.stringify(error.response?.data) || 'Failed to save batch. Please try again.'}`); 
    } finally {
      setLoading(false);
    }
  };

  const addMaterial = (mixerType) => {
    const materialsKey = `materials${mixerType}`;
    setFormData({
      ...formData,
      [materialsKey]: [...formData[materialsKey], { materialId: '', quantity: 0 }]
    });
  };

  const removeMaterial = (mixerType, index) => {
    const materialsKey = `materials${mixerType}`;
    const setMaterialsCount = mixerType === 1 ? setMaterialsCount1 : setMaterialsCount2;
    
    if (index >= setMaterialsCount && formData[materialsKey].length > 1) {
      const newMaterials = formData[materialsKey].filter((_, i) => i !== index);
      setFormData({ ...formData, [materialsKey]: newMaterials });
    }
  };

  const updateMaterial = (mixerType, index, field, value) => {
    const materialsKey = `materials${mixerType}`;
    const newMaterials = [...formData[materialsKey]];
    if (field === 'quantity') {
      newMaterials[index][field] = value === '' ? '' : parseFloat(value) || 0;
    } else if (field === 'materialId') {
      newMaterials[index][field] = value ? parseInt(value, 10) : '';
    } else {
      newMaterials[index][field] = value;
    }
    setFormData({ ...formData, [materialsKey]: newMaterials });
  };

  const finalBatchValue = parseFloat(formData.mixerValue1 || 0) + parseFloat(formData.mixerValue2 || 0);

  return (
    <div className="sand-plant-batch-form">
      <h3>{batchToEdit ? 'Edit Sand Plant Batch' : 'Create Sand Plant Batch'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Shift</label>
            <select
              value={formData.shift}
              onChange={(e) => setFormData({ ...formData, shift: e.target.value })}
              required
            >
              <option value="">Select Shift</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Operator Name</label>
          <input
            type="text"
            value={formData.operatorName}
            onChange={(e) => setFormData({ ...formData, operatorName: e.target.value })}
            required
          />
        </div>

        <div className="mixer-sections">
          <div className="mixer-section">
            <h4>Mixer 1 Selection</h4>
            <div className="form-group">
              <label>Select Mixer</label>
              <select
                value={formData.selectedMixer1 || ''}
                onChange={(e) => setFormData({ ...formData, selectedMixer1: e.target.value, mixerValue1: 0 })}
              >
                <option value="">Select Mixer</option>
                <option value="mixer1">Mixer 1</option>
              </select>
            </div>
            
            {formData.selectedMixer1 && (
              <>
                <div className="form-group">
                  <label>Mixer 1 Value</label>
                  <input
                    type="number"
                    step="0.001"
                    value={formData.mixerValue1 || ''}
                    onChange={(e) => setFormData({ ...formData, mixerValue1: e.target.value === '' ? '' : parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="sand-set-selection">
                  <div className="form-group">
                    <label>Select Sand Material Set</label>
                    <select
                      value={selectedSetId1}
                      onChange={(e) => handleSetSelection(e.target.value, 1)}
                      style={{ minWidth: '300px', height: '38px' }}
                    >
                      <option value="">Choose a sand set... ({sandSets.length} available)</option>
                      {sandSets.map((set) => (
                        <option key={set.id} value={set.id}>
                          {set.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="materials-section">
                  <h5>Raw Materials for Mixer 1</h5>
                  {formData.materials1.map((material, index) => {
                    const selectedMaterial = materials.find(m => m.id === material.materialId);
                    const isFromSet = index < setMaterialsCount1;
                    
                    return (
                      <div key={index} className="material-row">
                        {isFromSet ? (
                          <div className="material-name-qty">
                            <div className="material-name-half">{selectedMaterial?.name || 'Unknown Material'}</div>
                            <input
                              type="number"
                              step="0.001"
                              placeholder="Quantity"
                              value={material.quantity}
                              onChange={(e) => updateMaterial(1, index, 'quantity', e.target.value)}
                              className="quantity-input"
                            />
                          </div>
                        ) : (
                          <>
                            <select
                              value={material.materialId || ''}
                              onChange={(e) => updateMaterial(1, index, 'materialId', e.target.value)}
                            >
                              <option value="">Select Material</option>
                              {materials.map((mat) => (
                                <option key={mat.id} value={mat.id}>
                                  {mat.name}
                                </option>
                              ))}
                            </select>
                            <input
                              type="number"
                              step="0.001"
                              placeholder="Quantity"
                              value={material.quantity}
                              onChange={(e) => updateMaterial(1, index, 'quantity', e.target.value)}
                            />
                            <button
                              type="button"
                              onClick={() => removeMaterial(1, index)}
                              disabled={formData.materials1.length === 1}
                            >
                              Remove
                            </button>
                          </>
                        )}
                      </div>
                    );
                  })}
                  <button type="button" className="add-material-btn" onClick={() => addMaterial(1)}>
                    + Add Material
                  </button>
                </div>
              </>
            )}
          </div>
          
          <div className="mixer-section">
            <h4>Mixer 2 Selection</h4>
            <div className="form-group">
              <label>Select Mixer</label>
              <select
                value={formData.selectedMixer2 || ''}
                onChange={(e) => setFormData({ ...formData, selectedMixer2: e.target.value, mixerValue2: 0 })}
              >
                <option value="">Select Mixer</option>
                <option value="mixer2">Mixer 2</option>
              </select>
            </div>
            
            {formData.selectedMixer2 && (
              <>
                <div className="form-group">
                  <label>Mixer 2 Value</label>
                  <input
                    type="number"
                    step="0.001"
                    value={formData.mixerValue2 || ''}
                    onChange={(e) => setFormData({ ...formData, mixerValue2: e.target.value === '' ? '' : parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="sand-set-selection">
                  <div className="form-group">
                    <label>Select Sand Material Set</label>
                    <select
                      value={selectedSetId2}
                      onChange={(e) => handleSetSelection(e.target.value, 2)}
                      style={{ minWidth: '300px', height: '38px' }}
                    >
                      <option value="">Choose a sand set... ({sandSets.length} available)</option>
                      {sandSets.map((set) => (
                        <option key={set.id} value={set.id}>
                          {set.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="materials-section">
                  <h5>Raw Materials for Mixer 2</h5>
                  {formData.materials2.map((material, index) => {
                    const selectedMaterial = materials.find(m => m.id === material.materialId);
                    const isFromSet = index < setMaterialsCount2;
                    
                    return (
                      <div key={index} className="material-row">
                        {isFromSet ? (
                          <div className="material-name-qty">
                            <div className="material-name-half">{selectedMaterial?.name || 'Unknown Material'}</div>
                            <input
                              type="number"
                              step="0.001"
                              placeholder="Quantity"
                              value={material.quantity}
                              onChange={(e) => updateMaterial(2, index, 'quantity', e.target.value)}
                              className="quantity-input"
                            />
                          </div>
                        ) : (
                          <>
                            <select
                              value={material.materialId || ''}
                              onChange={(e) => updateMaterial(2, index, 'materialId', e.target.value)}
                            >
                              <option value="">Select Material</option>
                              {materials.map((mat) => (
                                <option key={mat.id} value={mat.id}>
                                  {mat.name}
                                </option>
                              ))}
                            </select>
                            <input
                              type="number"
                              step="0.001"
                              placeholder="Quantity"
                              value={material.quantity}
                              onChange={(e) => updateMaterial(2, index, 'quantity', e.target.value)}
                            />
                            <button
                              type="button"
                              onClick={() => removeMaterial(2, index)}
                              disabled={formData.materials2.length === 1}
                            >
                              Remove
                            </button>
                          </>
                        )}
                      </div>
                    );
                  })}
                  <button type="button" className="add-material-btn" onClick={() => addMaterial(2)}>
                    + Add Material
                  </button>
                </div>
              </>
            )}
          </div>
        </div>



        <div className="form-actions">
          <button type="submit" disabled={loading}>
            {loading ? 'Saving...' : (batchToEdit ? 'Update' : 'Create')} Batch
          </button>
          {onCancel && (
            <button type="button" onClick={onCancel}>Cancel</button>
          )}
        </div>
      </form>
    </div>
  );
};

export default SandPlantBatchForm;