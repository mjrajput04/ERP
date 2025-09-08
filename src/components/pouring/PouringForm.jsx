import React, { useState, useEffect } from 'react';
import pouringService from '../../services/pouringService';
import meltingService from '../../services/meltingService';
import mouldingService from '../../services/mouldingService';
import productService from '../../services/productService';
import { materialService } from '../../services/materialService';
import './Pouring.css';

const PouringForm = ({ onPouringAdded, editingPouring, onCancelEdit }) => {
  const initialFormState = {
    heatCode: '',
    partId: '',
    partName: '',

    shift: '',
    operatorName: '',
    startPouringTime: '',
    endPouringTime: '',
    firstBoxTemp: '',
    lastBoxTemp: '',
    mouldQty: 0,
    pouredQuantity: 0,
    remark: '',
    materials: [],
    temperatureTips: []
  };

  const [formData, setFormData] = useState(initialFormState);
  const [heatCodes, setHeatCodes] = useState([]);
  const [pouringStoreItems, setPouringStoreItems] = useState([]);
  const [pouringMaterials, setPouringMaterials] = useState([]);
  const [metalUsed, setMetalUsed] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [filteredHeatCodes, setFilteredHeatCodes] = useState([]);
  const [showPartDropdown, setShowPartDropdown] = useState(false);
  const [filteredParts, setFilteredParts] = useState([]);
  const [allParts, setAllParts] = useState([]);
  const [temperatureTipMaterials, setTemperatureTipMaterials] = useState([]);


  // Load heat codes and pouring store items on component mount
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        
        // Get available heat codes
        const heatCodesData = await pouringService.getAvailableHeatCodes();
        setHeatCodes(heatCodesData);
        
        // Get pouring store items
        const storeItemsData = await pouringService.getPouringStoreItems();
        setPouringStoreItems(storeItemsData);
        
        // Get pouring materials from store module
        const pouringMaterialsResponse = await materialService.getAll('', 'POURING');
        setPouringMaterials(pouringMaterialsResponse.data);
        
        // Get all parts from product module
        const partsData = await productService.getAllProducts();
        setAllParts(partsData);
        
        // Get temperature tip materials
        const tempTipMaterials = await pouringService.getTemperatureTipMaterials();
        setTemperatureTipMaterials(tempTipMaterials);
        

        
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch initial data');
        setLoading(false);
        console.error(err);
      }
    };

    fetchInitialData();
  }, []);

  // Set form data when editing an existing pouring
  useEffect(() => {
    if (editingPouring) {
      // Format time values for input fields
      const formatTime = (dateTimeString) => {
        const date = new Date(dateTimeString);
        return date.toISOString().slice(11, 16); // Format as "HH:MM" in UTC
      };

      setFormData({
        heatCode: editingPouring.heatCode,
        partId: editingPouring.partId,
        shift: editingPouring.shift || '',
        operatorName: editingPouring.operatorName,
        startPouringTime: formatTime(editingPouring.startPouringTime),
        endPouringTime: formatTime(editingPouring.endPouringTime),
        firstBoxTemp: editingPouring.firstBoxTemp,
        lastBoxTemp: editingPouring.lastBoxTemp,
        mouldQty: editingPouring.mouldQty,
        pouredQuantity: editingPouring.pouredQuantity || 0,
        remark: editingPouring.remark || '',
        materials: editingPouring.materials.map(material => ({
          id: material.id,
          materialId: material.materialId || material.pouringStoreItemId,
          materialName: material.materialName,
          unit: material.unit,
          quantity: material.quantity
        })),
        temperatureTips: editingPouring.temperatureTips ? editingPouring.temperatureTips.map(tip => ({
          id: tip.id,
          materialId: tip.materialId,
          materialName: tip.materialName,
          unit: tip.unit,
          quantity: tip.quantity
        })) : []
      });
      
      setMetalUsed(editingPouring.metalUsed);
    }
  }, [editingPouring]);

  // Handle heat code selection from dropdown
  const handleHeatCodeSelect = async (selectedHeatCode) => {
    const selectedHeatCodeData = heatCodes.find(hc => hc.heatCode === selectedHeatCode);
    
    if (selectedHeatCodeData) {
      try {
        setLoading(true);
        
        try {
          // Get metal used from melting batch
          const meltingBatchData = await meltingService.getBatchByHeatCode(selectedHeatCode);
          
          // Get mould quantity from moulding batch
          const mouldingData = await mouldingService.getMouldings();
          const mouldingBatch = mouldingData.find(m => m.heatCode === selectedHeatCode);
          
          // Auto-fill part name based on part ID
          const selectedPart = allParts.find(part => part.partId === selectedHeatCodeData.partId);
          
          setFormData({
            ...formData,
            heatCode: selectedHeatCode,
            partId: selectedHeatCodeData.partId,
            partName: selectedPart ? selectedPart.partName : (mouldingBatch ? mouldingBatch.partName || '' : ''),

            mouldQty: mouldingBatch ? mouldingBatch.mouldCavity : 0,
            pouredQuantity: 0,
            remark: '',
            materials: [], // Reset materials when heat code changes
            temperatureTips: [] // Reset temperature tips when heat code changes
          });
          
          if (meltingBatchData && meltingBatchData.selectedMetals && meltingBatchData.selectedMetals.length > 0) {
            setMetalUsed(meltingBatchData.selectedMetals.map(metal => ({
              id: metal.materialId,
              materialName: metal.materialName,
              quantity: metal.quantityKg,
              unit: "kg"
            })));
          } else {
            console.log('No metal usage data found for heat code:', selectedHeatCode);
            setMetalUsed([]);
          }
        } catch (err) {
          console.error('Error fetching melting batch data:', err);
          setMetalUsed([]);
        }
        
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch related data for the selected heat code');
        setLoading(false);
        console.error(err);
      }
    }
  };

  // Handle manual heat code input
  const handleHeatCodeInput = (e) => {
    const heatCode = e.target.value;
    setFormData({
      ...formData,
      heatCode: heatCode
    });
    
    // Filter heat codes based on input
    const filtered = heatCodes.filter(hc => 
      hc.heatCode.toLowerCase().includes(heatCode.toLowerCase())
    );
    setFilteredHeatCodes(filtered);
    setShowDropdown(heatCode.length > 0 && filtered.length > 0);
    
    // Check if manually entered heat code matches any existing one
    const matchingHeatCode = heatCodes.find(hc => hc.heatCode === heatCode);
    if (matchingHeatCode) {
      handleHeatCodeSelect(heatCode);
    }
  };

  // Handle dropdown item click
  const handleDropdownSelect = (heatCode) => {
    handleHeatCodeSelect(heatCode);
    setShowDropdown(false);
  };

  // Handle input focus
  const handleInputFocus = () => {
    setFilteredHeatCodes(heatCodes);
    setShowDropdown(heatCodes.length > 0);
  };

  // Handle input blur
  const handleInputBlur = () => {
    setTimeout(() => setShowDropdown(false), 200);
  };

  // Handle part ID input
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

  // Handle part dropdown select
  const handlePartDropdownSelect = (partId) => {
    const selectedPart = allParts.find(part => part.partId === partId);
    setFormData({
      ...formData,
      partId: partId,
      partName: selectedPart ? selectedPart.partName : ''
    });
    setShowPartDropdown(false);
  };

  // Handle part input focus
  const handlePartInputFocus = () => {
    setFilteredParts(allParts);
    setShowPartDropdown(allParts.length > 0);
  };

  // Handle part input blur
  const handlePartInputBlur = () => {
    setTimeout(() => setShowPartDropdown(false), 200);
  };



  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Add a new material to the list
  const handleAddMaterial = () => {
    if (pouringMaterials.length === 0) {
      setError('No pouring materials available');
      return;
    }
    
    const newMaterial = {
      materialId: '',
      materialName: '',
      unit: '',
      quantity: 0
    };
    
    setFormData({
      ...formData,
      materials: [...formData.materials, newMaterial]
    });
    setError(''); // Clear any previous errors
  };

  // Remove a material from the list
  const handleRemoveMaterial = (index) => {
    const updatedMaterials = [...formData.materials];
    updatedMaterials.splice(index, 1);
    
    setFormData({
      ...formData,
      materials: updatedMaterials
    });
  };

  // Handle material selection change
  const handleMaterialChange = (index, e) => {
    const materialId = e.target.value ? parseInt(e.target.value) : '';
    const selectedMaterial = materialId ? pouringMaterials.find(material => material.id === materialId) : null;
    
    const updatedMaterials = [...formData.materials];
    updatedMaterials[index] = {
      ...updatedMaterials[index],
      materialId: materialId,
      materialName: selectedMaterial ? selectedMaterial.name : '',
      unit: selectedMaterial ? selectedMaterial.unit : ''
    };
    
    setFormData({
      ...formData,
      materials: updatedMaterials
    });
  };

  // Handle material quantity change
  const handleQuantityChange = (index, e) => {
    const quantity = e.target.value === '' ? '' : parseFloat(e.target.value) || 0;
    const updatedMaterials = [...formData.materials];
    updatedMaterials[index] = {
      ...updatedMaterials[index],
      quantity
    };
    
    setFormData({
      ...formData,
      materials: updatedMaterials
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      // Validate required fields
      if (!formData.heatCode) {
        setError('Heat code is required');
        setLoading(false);
        return;
      }
      
      if (!formData.operatorName) {
        setError('Operator name is required');
        setLoading(false);
        return;
      }
      
      if (!formData.startPouringTime) {
        setError('Start pouring time is required');
        setLoading(false);
        return;
      }
      
      if (!formData.endPouringTime) {
        setError('End pouring time is required');
        setLoading(false);
        return;
      }
      
      if (!formData.firstBoxTemp) {
        setError('First box temperature is required');
        setLoading(false);
        return;
      }
      
      if (!formData.lastBoxTemp) {
        setError('Last box temperature is required');
        setLoading(false);
        return;
      }
      
      // Check if remark is required when quantities don't match
      if (parseInt(formData.pouredQuantity) !== parseInt(formData.mouldQty) && !formData.remark.trim()) {
        setError('Remark is required when poured quantity differs from mould quantity');
        setLoading(false);
        return;
      }
      
      // Format data for API
      const today = new Date().toISOString().split('T')[0];
      const pouringData = {
        heatCode: formData.heatCode,
        partId: formData.partId,
        partName: formData.partName,

        shift: formData.shift,
        operatorName: formData.operatorName,
        startPouringTime: `${today}T${formData.startPouringTime}:00.000Z`,
        endPouringTime: `${today}T${formData.endPouringTime}:00.000Z`,
        firstBoxTemp: parseFloat(formData.firstBoxTemp),
        lastBoxTemp: parseFloat(formData.lastBoxTemp),
        mouldQty: parseInt(formData.mouldQty),
        pouredQuantity: parseInt(formData.pouredQuantity) || 0,
        remark: formData.remark,
        materials: formData.materials.map(material => ({
          materialId: material.materialId,
          quantity: parseFloat(material.quantity)
        })),
        temperatureTips: formData.temperatureTips.map(tip => ({
          materialId: tip.materialId,
          quantity: parseFloat(tip.quantity)
        }))
      };
      
      let result;
      if (editingPouring) {
        result = await pouringService.updatePouring(editingPouring.id, pouringData);
        alert('Pouring batch updated successfully!');
      } else {
        result = await pouringService.createPouring(pouringData);
        alert('Pouring batch created successfully!');
      }
      
      setLoading(false);
      setFormData(initialFormState);
      setMetalUsed([]);
      
      // Call the onPouringAdded callback to notify parent component
      if (onPouringAdded) {
        onPouringAdded(result);
      }
      
      if (editingPouring && onCancelEdit) {
        onCancelEdit();
      }
    } catch (err) {
      let errorMessage = 'Failed to save pouring data';
      
      // Try to extract a more specific error message from the response
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'string') {
          errorMessage = err.response.data;
        } else if (err.response.data.message) {
          errorMessage = err.response.data.message;
        }
      }
      
      setError(errorMessage);
      setLoading(false);
      console.error('Form submission error:', err);
    }
  };

  return (
    <div className="pouring-form">
      <h3>{editingPouring ? 'Edit Pouring Batch' : 'New Pouring Batch'}</h3>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="heatCode">Heat Code</label>
            <div className="heat-code-combo">
              <input
                type="text"
                id="heatCode"
                name="heatCode"
                className="form-control"
                value={formData.heatCode}
                onChange={handleHeatCodeInput}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
                placeholder="Enter or select heat code"
                required
                disabled={editingPouring}
                autoComplete="off"
              />
              {showDropdown && (
                <div className="dropdown-list">
                  {filteredHeatCodes.map(hc => (
                    <div 
                      key={hc.heatCode} 
                      className="dropdown-item"
                      onClick={() => handleDropdownSelect(hc.heatCode)}
                    >
                      {hc.heatCode}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="partId">Part ID</label>
            <div className="part-id-combo">
              <input
                type="text"
                id="partId"
                name="partId"
                className="form-control"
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
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="partName">Part Name</label>
            <input
              type="text"
              id="partName"
              name="partName"
              className="form-control read-only"
              value={formData.partName}
              readOnly
            />
          </div>
          

        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="shift">Shift</label>
            <select
              id="shift"
              name="shift"
              className="form-control"
              value={formData.shift}
              onChange={handleInputChange}
            >
              <option value="">Select Shift</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="operatorName">Operator Name</label>
            <input
              type="text"
              id="operatorName"
              name="operatorName"
              className="form-control"
              value={formData.operatorName}
              onChange={handleInputChange}
              required
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="startPouringTime">Start Pouring Time</label>
            <input
              type="time"
              id="startPouringTime"
              name="startPouringTime"
              className="form-control"
              value={formData.startPouringTime}
              onChange={handleInputChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="endPouringTime">End Pouring Time</label>
            <input
              type="time"
              id="endPouringTime"
              name="endPouringTime"
              className="form-control"
              value={formData.endPouringTime}
              onChange={handleInputChange}
              required
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="firstBoxTemp">First Box Temperature</label>
            <input
              type="number"
              id="firstBoxTemp"
              name="firstBoxTemp"
              className="form-control"
              value={formData.firstBoxTemp}
              onChange={handleInputChange}
              step="0.01"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="lastBoxTemp">Last Box Temperature</label>
            <input
              type="number"
              id="lastBoxTemp"
              name="lastBoxTemp"
              className="form-control"
              value={formData.lastBoxTemp}
              onChange={handleInputChange}
              step="0.01"
              required
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="mouldQty">Number of Mould</label>
            <input
              type="number"
              id="mouldQty"
              name="mouldQty"
              className="form-control read-only"
              value={formData.mouldQty}
              readOnly
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="pouredQuantity">Poured Quantity</label>
            <input
              type="number"
              id="pouredQuantity"
              name="pouredQuantity"
              className="form-control"
              value={formData.pouredQuantity}
              onChange={handleInputChange}
              min="0"
            />
          </div>
        </div>
        
        {parseInt(formData.pouredQuantity) !== parseInt(formData.mouldQty) && (
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="remark">Remark *</label>
              <textarea
                id="remark"
                name="remark"
                className="form-control"
                value={formData.remark}
                onChange={handleInputChange}
                rows="3"
                placeholder="Please provide a reason for the quantity difference"
                required
              />
            </div>
          </div>
        )}
        
        <div className="metal-used-section">
          <h4>Metal Used (from Melting Batch)</h4>
          {metalUsed && metalUsed.length > 0 ? (
            <div className="metal-list">
              <div className="metal-list-header">
                <div>Material</div>
                <div>Quantity</div>
                <div>Unit</div>
              </div>
              {metalUsed.map((metal, index) => (
                <div key={index} className="metal-list-item">
                  <div className="metal-list-col">{metal.materialName}</div>
                  <div className="metal-list-col">{metal.quantity}</div>
                  <div className="metal-list-col small">{metal.unit}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-data-message">No metal usage data available for this heat code</div>
          )}
        </div>
        
        <div className="materials-section">
          <h4>Select Materials</h4>
          <button 
            type="button" 
            className="add-material-btn"
            onClick={handleAddMaterial}
          >
            Add Material
          </button>
          
          {formData.materials.length > 0 ? (
            <div className="material-list">
              <div className="material-list-header">
                <div>Material</div>
                <div>Quantity</div>
                <div>Unit</div>
                <div>Action</div>
              </div>
              {formData.materials.map((material, index) => (
                <div key={index} className="material-list-item">
                  <div className="material-list-col">
                    <select
                      value={material.materialId}
                      onChange={(e) => handleMaterialChange(index, e)}
                      required
                    >
                      <option value="">Select Material</option>
                      {pouringMaterials.map(material => (
                        <option key={material.id} value={material.id}>
                          {material.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="material-list-col">
                    <input
                      type="number"
                      value={material.quantity}
                      onChange={(e) => handleQuantityChange(index, e)}
                      step="0.001"
                      min="0"
                      required
                      placeholder="0.000"
                    />
                  </div>
                  <div className="material-list-col small">
                    {material.unit || '-'}
                  </div>
                  <div className="material-list-col small">
                    <button
                      type="button"
                      className="remove-material-btn"
                      onClick={() => handleRemoveMaterial(index)}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No materials added</p>
          )}
        </div>
        
        <div className="temperature-tips-section">
          <h4>Temperature Tip Selection</h4>
          <button 
            type="button" 
            className="add-material-btn"
            onClick={() => {
              const newTip = { materialId: '', materialName: '', unit: '', quantity: 0 };
              setFormData({ ...formData, temperatureTips: [...formData.temperatureTips, newTip] });
            }}
          >
            Add Temperature Tip
          </button>
          
          {formData.temperatureTips.length > 0 ? (
            <div className="material-list">
              <div className="material-list-header">
                <div>Material</div>
                <div>Quantity</div>
                <div>Unit</div>
                <div>Action</div>
              </div>
              {formData.temperatureTips.map((tip, index) => (
                <div key={index} className="material-list-item">
                  <div className="material-list-col">
                    <select
                      value={tip.materialId}
                      onChange={(e) => {
                        const materialId = e.target.value ? parseInt(e.target.value) : '';
                        const selectedMaterial = materialId ? temperatureTipMaterials.find(m => m.id === materialId) : null;
                        const updatedTips = [...formData.temperatureTips];
                        updatedTips[index] = {
                          ...updatedTips[index],
                          materialId: materialId,
                          materialName: selectedMaterial ? selectedMaterial.name : '',
                          unit: selectedMaterial ? selectedMaterial.unit : ''
                        };
                        setFormData({ ...formData, temperatureTips: updatedTips });
                      }}
                    >
                      <option value="">Select Material</option>
                      {temperatureTipMaterials.map(material => (
                        <option key={material.id} value={material.id}>
                          {material.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="material-list-col">
                    <input
                      type="number"
                      value={tip.quantity}
                      onChange={(e) => {
                        const quantity = e.target.value === '' ? '' : parseInt(e.target.value) || 0;
                        const updatedTips = [...formData.temperatureTips];
                        updatedTips[index] = { ...updatedTips[index], quantity };
                        setFormData({ ...formData, temperatureTips: updatedTips });
                      }}
                      step="1"
                      min="0"
                      placeholder="0"
                    />
                  </div>
                  <div className="material-list-col small">
                    {tip.unit || '-'}
                  </div>
                  <div className="material-list-col small">
                    <button
                      type="button"
                      className="remove-material-btn"
                      onClick={() => {
                        const updatedTips = [...formData.temperatureTips];
                        updatedTips.splice(index, 1);
                        setFormData({ ...formData, temperatureTips: updatedTips });
                      }}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No temperature tips added</p>
          )}
        </div>
        
        <div style={{ marginTop: '20px' }}>
          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading}
          >
            {loading ? 'Saving...' : (editingPouring ? 'Update' : 'Save')}
          </button>
          
          {editingPouring && (
            <button 
              type="button" 
              className="cancel-btn"
              onClick={onCancelEdit}
              disabled={loading}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default PouringForm;