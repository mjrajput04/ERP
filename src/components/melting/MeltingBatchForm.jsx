import React, { useState, useEffect } from 'react';
import meltingService from '../../services/meltingService';
import { metalMaterialSetAPI } from '../../services/metalMaterialSetService';
import productService from '../../services/productService';
import { materialService } from '../../services/materialService';

const MeltingBatchForm = ({ batchToEdit, onSave, onCancel }) => {
  const [metals, setMetals] = useState([]);
  const [tappingTips, setTappingTips] = useState([]);
  const [temperatureTipMaterials, setTemperatureTipMaterials] = useState([]);
  const [parts, setParts] = useState([]);
  const [allParts, setAllParts] = useState([]);
  const [metalSets, setMetalSets] = useState([]);
  const [selectedSetId, setSelectedSetId] = useState('');
  const [isFromSet, setIsFromSet] = useState(false);
  const [setMaterialsCount, setSetMaterialsCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showPartDropdown, setShowPartDropdown] = useState(false);
  const [filteredParts, setFilteredParts] = useState([]);
  const [formData, setFormData] = useState({
    heatCode: '',
    date: new Date().toISOString().split('T')[0],
    partId: '',
    partName: '',
    poNumber: '',
    furnaceNumber: '',
    liningNumber: '',
    shift: '',
    operatorName: '',
    furnaceOnTime: '',
    furnaceOffTime: '',
    tappingTemperature: '',
    selectedMetals: [{ materialId: '', materialName: '', quantityKg: 0 }],
    selectedTappingTips: [{ tipId: '', tipName: '', quantityPieces: 0 }]
  });

  useEffect(() => {
    // Load metals and tapping tips
    loadMetals();
    loadTappingTips();
    loadTemperatureTipMaterials();
    loadMetalSets();
    
    // Initial load of all parts
    loadAllParts();
    loadProductParts();
    
    if (batchToEdit) {
      const editDate = batchToEdit.date.split('T')[0];
      setFormData({
        heatCode: batchToEdit.heatCode,
        date: editDate,
        partId: batchToEdit.partId,
        partName: batchToEdit.partName,
        poNumber: batchToEdit.poNumber,
        furnaceNumber: batchToEdit.furnaceNumber || '',
        liningNumber: batchToEdit.liningNumber || '',
        shift: batchToEdit.shift || '',
        operatorName: batchToEdit.operatorName,
        furnaceOnTime: batchToEdit.furnaceOnTime || '',
        furnaceOffTime: batchToEdit.furnaceOffTime || '',
        tappingTemperature: batchToEdit.tappingTemperature || '',
        selectedMetals: batchToEdit.selectedMetals.length > 0 
          ? batchToEdit.selectedMetals 
          : [{ materialId: '', materialName: '', quantityKg: 0 }],
        selectedTappingTips: batchToEdit.selectedTappingTips.length > 0 
          ? batchToEdit.selectedTappingTips 
          : [{ tipId: '', tipName: '', quantityPieces: 0 }]
      });
    }
  }, [batchToEdit]);

  const loadMetals = async () => {
    try {
      console.log('Loading metals from store');
      const response = await materialService.getAll('', 'MELTING');
      console.log('Metals response:', response.data);
      setMetals(response.data);
      

    } catch (error) {
      console.error('Error loading metals:', error);
      alert('Failed to load metals from the store. Please check if the melting store has been set up.');
    }
  };

  const loadTappingTips = async () => {
    try {
      const response = await meltingService.getTappingTips();
      setTappingTips(response.data);
    } catch (error) {
      console.error('Error loading tapping tips:', error);
    }
  };

  const loadTemperatureTipMaterials = async () => {
    try {
      const response = await materialService.getAll('', 'TEMPERATURE TIP');
      setTemperatureTipMaterials(response.data);
    } catch (error) {
      console.error('Error loading temperature tip materials:', error);
    }
  };

  const loadMetalSets = async () => {
    try {
      console.log('Loading metal sets...');
      const response = await metalMaterialSetAPI.getAll();
      console.log('Metal sets response:', response.data);
      console.log('First set structure:', response.data[0]);
      setMetalSets(response.data);
    } catch (error) {
      console.error('Error loading metal sets:', error);
    }
  };

  const handleSetSelection = async (setId) => {
    setSelectedSetId(setId);
    if (setId) {
      try {
        const response = await metalMaterialSetAPI.getById(setId);
        const setData = response.data;
        
        // Convert set materials to the format expected by the form
        const setMaterials = setData.materials.map(material => ({
          materialId: material.materialId,
          materialName: material.materialName,
          quantityKg: 0 // Start with 0, user will input quantity
        }));
        
        setFormData({
          ...formData,
          selectedMetals: setMaterials
        });
        setIsFromSet(true);
        setSetMaterialsCount(setMaterials.length);
      } catch (error) {
        console.error('Error loading set materials:', error);
      }
    } else {
      setIsFromSet(false);
      setSetMaterialsCount(0);
    }
  };

  const loadAllParts = async () => {
    try {
      console.log('Loading all parts');
      const response = await meltingService.getAllParts();
      console.log('Parts response:', response.data);
      setParts(response.data);
      return response.data;
    } catch (error) {
      console.error('Error loading parts:', error);
      alert('Failed to load parts. Please try again.');
      return [];
    }
  };

  const loadProductParts = async () => {
    try {
      console.log('Loading product parts');
      const response = await productService.getAllProducts();
      console.log('Product parts response:', response);
      setAllParts(response);
    } catch (error) {
      console.error('Error loading product parts:', error);
    }
  };

  const handleDateChange = (e) => {
    const date = e.target.value;
    setFormData({ 
      ...formData, 
      date: date || new Date().toISOString().split('T')[0]
    });
  };

  const handlePartIdInput = (e) => {
    const partId = e.target.value;
    const selectedPart = allParts.find(part => part.partId === partId);
    
    setFormData({
      ...formData,
      partId: partId,
      partName: selectedPart ? selectedPart.partName : ''
    });
    
    // Filter parts based on input
    const filtered = allParts.filter(part => 
      part.partId.toLowerCase().includes(partId.toLowerCase())
    );
    setFilteredParts(filtered);
    setShowPartDropdown(partId.length > 0 && filtered.length > 0);
  };

  const handlePartDropdownSelect = (partId) => {
    const selectedPart = allParts.find(part => part.partId === partId);
    setFormData({
      ...formData,
      partId: partId,
      partName: selectedPart ? selectedPart.partName : ''
    });
    setShowPartDropdown(false);
  };

  const handlePartInputFocus = () => {
    setFilteredParts(allParts);
    setShowPartDropdown(allParts.length > 0);
  };

  const handlePartInputBlur = () => {
    setTimeout(() => setShowPartDropdown(false), 200);
  };

  const addMetal = () => {
    setFormData({
      ...formData,
      selectedMetals: [...formData.selectedMetals, { materialId: '', materialName: '', quantityKg: 0 }]
    });
  };

  const removeMetal = (index) => {
    if (index >= setMaterialsCount && formData.selectedMetals.length > 1) {
      const newMetals = formData.selectedMetals.filter((_, i) => i !== index);
      setFormData({ ...formData, selectedMetals: newMetals });
    }
  };

  const updateMetal = (index, field, value) => {
    const newMetals = [...formData.selectedMetals];
    
    if (field === 'materialId') {
      const selectedMetal = metals.find(m => m.id.toString() === value);
      console.log('Selected metal:', selectedMetal);
      
      if (selectedMetal) {
        newMetals[index] = {
          ...newMetals[index],
          materialId: parseInt(value),
          materialName: selectedMetal.name
        };
        console.log('Updated metal row:', newMetals[index]);
      } else {
        newMetals[index] = {
          ...newMetals[index],
          materialId: value ? parseInt(value) : '',
          materialName: ''
        };
      }
    } else {
      newMetals[index][field] = field === 'quantityKg' ? (value === '' ? '' : parseFloat(value) || 0) : value;
    }
    
    setFormData({ ...formData, selectedMetals: newMetals });
  };

  const addTappingTip = () => {
    setFormData({
      ...formData,
      selectedTappingTips: [...formData.selectedTappingTips, { tipId: '', tipName: '', quantityPieces: 0 }]
    });
  };

  const removeTappingTip = (index) => {
    if (formData.selectedTappingTips.length > 1) {
      const newTips = formData.selectedTappingTips.filter((_, i) => i !== index);
      setFormData({ ...formData, selectedTappingTips: newTips });
    }
  };

  const updateTappingTip = (index, field, value) => {
    const newTips = [...formData.selectedTappingTips];
    
    if (field === 'tipId') {
      const selectedMaterial = temperatureTipMaterials.find(m => m.id.toString() === value);
      newTips[index] = {
        ...newTips[index],
        tipId: parseInt(value),
        tipName: selectedMaterial ? selectedMaterial.name : ''
      };
    } else {
      newTips[index][field] = field === 'quantityPieces' ? (value === '' ? '' : parseInt(value) || 0) : value;
    }
    
    setFormData({ ...formData, selectedTappingTips: newTips });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      

      
      // Filter out empty metals and tips
      const filteredMetals = formData.selectedMetals.filter(m => m.materialId && m.quantityKg > 0);
      const filteredTips = formData.selectedTappingTips.filter(t => t.tipId && t.quantityPieces > 0);
      
      const batchData = {
        ...formData,
        date: new Date(formData.date).toISOString(),
        selectedMetals: filteredMetals,
        selectedTappingTips: filteredTips
      };

      if (batchToEdit) {
        await meltingService.updateBatch(batchToEdit.id, batchData);
      } else {
        await meltingService.createBatch(batchData);
      }

      if (onSave) {
        onSave();
      } else {
        // Reset form
        setFormData({
          heatCode: '',
          date: new Date().toISOString().split('T')[0],
          partId: '',
          partName: '',
          poNumber: '',
          furnaceNumber: '',
          liningNumber: '',
          shift: '',
          operatorName: '',
          furnaceOnTime: '',
          furnaceOffTime: '',
          tappingTemperature: '',
          selectedMetals: [{ materialId: '', materialName: '', quantityKg: 0 }],
          selectedTappingTips: [{ tipId: '', tipName: '', quantityPieces: 0 }]
        });
        
        // Reload all parts
        loadAllParts();
      }
      
      alert(`Melting batch ${batchToEdit ? 'updated' : 'created'} successfully!`);
    } catch (error) {
      console.error('Error saving batch:', error);
      
      // Check if the error response contains a message from the server
      if (error.response && error.response.data) {
        alert(error.response.data);
      } else {
        alert(`Error ${batchToEdit ? 'updating' : 'creating'} melting batch. Please try again.`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="melting-batch-form">
      <h3>{batchToEdit ? 'Edit Melting Batch' : 'Create Melting Batch'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label>Heat Code *</label>
            <input
              type="text"
              value={formData.heatCode}
              onChange={(e) => setFormData({ ...formData, heatCode: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={handleDateChange}
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label>Part ID</label>
            <div className="part-id-combo">
              <input
                type="text"
                value={formData.partId}
                onChange={handlePartIdInput}
                onFocus={handlePartInputFocus}
                onBlur={handlePartInputBlur}
                placeholder="Enter or select part ID"
                autoComplete="off"
              />
              {showPartDropdown && (
                <div className="dropdown-list">
                  {filteredParts.map(part => (
                    <div 
                      key={part.partId} 
                      className="dropdown-item"
                      onClick={() => handlePartDropdownSelect(part.partId)}
                    >
                      {part.partId}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="form-group">
            <label>Part Name</label>
            <input
              type="text"
              value={formData.partName}
              readOnly
              className="read-only"
            />
          </div>
        </div>



        <div className="form-row">
          <div className="form-group">
            <label>Furnace Number</label>
            <input
              type="text"
              value={formData.furnaceNumber}
              onChange={(e) => setFormData({ ...formData, furnaceNumber: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Linning Number</label>
            <input
              type="text"
              value={formData.liningNumber}
              onChange={(e) => setFormData({ ...formData, liningNumber: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Shift</label>
            <select
              value={formData.shift}
              onChange={(e) => setFormData({ ...formData, shift: e.target.value })}
            >
              <option value="">Select Shift</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Operator Name *</label>
            <input
              type="text"
              value={formData.operatorName}
              onChange={(e) => setFormData({ ...formData, operatorName: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="section-title">Metal Selection</div>
        <div className="metal-set-selection">
          <div className="form-group">
            <label>Select Metal Material Set</label>
            <select
              value={selectedSetId}
              onChange={(e) => handleSetSelection(e.target.value)}
              style={{ minWidth: '300px', height: '38px' }}
            >
              <option value="">Choose a metal set...</option>
              {metalSets.map((set) => (
                <option key={set.id} value={set.id}>
                  {set.setName || set.name || set.title || `Set ${set.id}`}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="materials-section">
          {Array.from({ length: Math.ceil(formData.selectedMetals.length / 3) }, (_, rowIndex) => (
            <div key={rowIndex} className="material-row-group">
              {formData.selectedMetals.slice(rowIndex * 3, rowIndex * 3 + 3).map((metal, colIndex) => {
                const index = rowIndex * 3 + colIndex;
                return (
                  <div key={index} className="material-item">
                    {index < setMaterialsCount ? (
                      <div className="material-name-qty">
                        <div className="material-name-half">{metal.materialName}</div>
                        <div className="quantity-half">
                          <input
                            type="number"
                            step="0.001"
                            placeholder="Qty (kg)"
                            value={metal.quantityKg}
                            onChange={(e) => updateMetal(index, 'quantityKg', e.target.value)}
                            className="quantity-input"
                          />
                        </div>
                      </div>
                    ) : (
                      <>
                        <select
                          value={metal.materialId}
                          onChange={(e) => updateMetal(index, 'materialId', e.target.value)}
                          style={{ width: '100%', height: '38px', marginBottom: '5px' }}
                        >
                          <option value="">Select Metal</option>
                          {metals.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          step="0.001"
                          placeholder="Quantity (kg)"
                          value={metal.quantityKg}
                          onChange={(e) => updateMetal(index, 'quantityKg', e.target.value)}
                          style={{ width: '100%', height: '38px', marginBottom: '5px' }}
                        />
                        <button
                          type="button"
                          onClick={() => removeMetal(index)}
                          disabled={formData.selectedMetals.length === 1}
                          style={{ width: '100%', height: '30px' }}
                        >
                          Remove
                        </button>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
          <button type="button" className="add-material-btn" onClick={addMetal}>
            + Add Metal
          </button>
        </div>

        {/* <div className="section-title">Temperature Tip Selection</div>
        <div className="tips-section">
          {formData.selectedTappingTips.map((tip, index) => (
            <div key={index} className="tip-row">
              <select
                value={tip.tipId}
                onChange={(e) => updateTappingTip(index, 'tipId', e.target.value)}
                style={{ minWidth: '250px', height: '38px' }}
              >
                <option value="">Select Temperature Tip</option>
                {temperatureTipMaterials.map((material) => (
                  <option key={material.id} value={material.id}>
                    {material.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Quantity (pieces)"
                value={tip.quantityPieces}
                onChange={(e) => updateTappingTip(index, 'quantityPieces', e.target.value)}
                style={{ width: '150px', height: '38px' }}
              />
              <button
                type="button"
                onClick={() => removeTappingTip(index)}
                disabled={formData.selectedTappingTips.length === 1}
              >
                Remove
              </button>
            </div>
          ))}
          <button type="button" className="add-tip-btn" onClick={addTappingTip}>
            + Add Temperature Tip
          </button>
        </div> */}

        <div className="section-title">Additional Information</div>
        <div className="form-row">
          <div className="form-group">
            <label>Furnace On Time</label>
            <input
              type="time"
              value={formData.furnaceOnTime}
              onChange={(e) => setFormData({ ...formData, furnaceOnTime: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Furnace Off Time</label>
            <input
              type="time"
              value={formData.furnaceOffTime}
              onChange={(e) => setFormData({ ...formData, furnaceOffTime: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Tapping Temperature</label>
            <input
              type="text"
              value={formData.tappingTemperature}
              onChange={(e) => setFormData({ ...formData, tappingTemperature: e.target.value })}
              placeholder="e.g., 1450°C"
            />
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

export default MeltingBatchForm;