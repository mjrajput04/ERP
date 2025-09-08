import { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import productService from '../../services/productService';

const ProductForm = ({ product, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    partId: '',
    partName: '',
    weightPerPiece: 0,
    pricePerPiece: 0,
    cavityPerBox: 0,
    bunchWeight: 0,
    totalBox: 0,
    sandWeight: 0,
    materialGrade: '',
    productCores: []
  });
  
  const [availableCores, setAvailableCores] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCoreNames();
    
    if (product) {
      setFormData({
        partId: product.partId,
        partName: product.partName,
        weightPerPiece: product.weightPerPiece,
        pricePerPiece: product.pricePerPiece,
        cavityPerBox: product.cavityPerBox,
        bunchWeight: product.bunchWeight || 0,
        totalBox: product.totalBox || 0,
        sandWeight: product.sandWeight || 0,
        materialGrade: product.materialGrade || '',
        productCores: product.productCores || []
      });
    }
  }, [product]);
  
  const fetchCoreNames = async () => {
    try {
      setLoading(true);
      const coreNames = await productService.getAllCoreNames();
      setAvailableCores(coreNames);
    } catch (error) {
      console.error('Error fetching core names:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const numericFields = ['cavityPerBox', 'totalBox'];
    const decimalFields = ['weightPerPiece', 'pricePerPiece', 'bunchWeight', 'sandWeight'];
    
    let processedValue = value;
    if (numericFields.includes(name)) {
      processedValue = value === '' ? '' : parseInt(value, 10) || 0;
    } else if (decimalFields.includes(name)) {
      processedValue = value === '' ? '' : parseFloat(value) || 0;
    }
    
    setFormData({
      ...formData,
      [name]: processedValue
    });
  };
  
  const handleCoreChange = (index, field, value) => {
    const updatedCores = [...formData.productCores];
    updatedCores[index] = {
      ...updatedCores[index],
      [field]: field === 'perPieceCore' ? (value === '' ? '' : parseFloat(value) || 0) : value
    };
    setFormData({
      ...formData,
      productCores: updatedCores
    });
  };
  
  const addCore = () => {
    setFormData({
      ...formData,
      productCores: [
        ...formData.productCores,
        { id: 0, coreName: '', perPieceCore: 0 }
      ]
    });
  };
  
  const removeCore = (index) => {
    const updatedCores = [...formData.productCores];
    updatedCores.splice(index, 1);
    setFormData({
      ...formData,
      productCores: updatedCores
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      weightPerPiece: parseFloat(formData.weightPerPiece) || 0,
      pricePerPiece: parseFloat(formData.pricePerPiece) || 0,
      cavityPerBox: parseInt(formData.cavityPerBox, 10) || 0,
      bunchWeight: parseFloat(formData.bunchWeight) || 0,
      totalBox: parseInt(formData.totalBox, 10) || 0,
      sandWeight: parseFloat(formData.sandWeight) || 0,
      materialGrade: formData.materialGrade || '',
      productCores: formData.productCores.map(core => ({
        ...core,
        perPieceCore: parseFloat(core.perPieceCore) || 0
      }))
    };

    if (product) {
      submitData.id = product.id;
    }

    onSubmit(submitData);
  };

  return (
    <div className="modal-overlay">
      <div className="product-form-modal">
        <div className="modal-header">
          <h3>{product ? 'Edit Product' : 'Add New Product'}</h3>
          <button className="close-btn" onClick={onCancel}>
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="partId">Part ID</label>
              <input
                type="text"
                id="partId"
                name="partId"
                value={formData.partId}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="partName">Part Name</label>
              <input
                type="text"
                id="partName"
                name="partName"
                value={formData.partName}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="weightPerPiece">Weight Per Piece (kg)</label>
              <input
                type="number"
                id="weightPerPiece"
                name="weightPerPiece"
                value={formData.weightPerPiece}
                onChange={handleChange}
                step="0.001"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="pricePerPiece">Price Per Piece</label>
              <input
                type="number"
                id="pricePerPiece"
                name="pricePerPiece"
                value={formData.pricePerPiece}
                onChange={handleChange}
                step="0.01"
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="cavityPerBox">Cavity Per Box</label>
              <input
                type="number"
                id="cavityPerBox"
                name="cavityPerBox"
                value={formData.cavityPerBox}
                onChange={handleChange}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="totalBox">Total Box</label>
              <input
                type="number"
                id="totalBox"
                name="totalBox"
                value={formData.totalBox}
                onChange={handleChange}
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="bunchWeight">Bunch Weight (kg)</label>
              <input
                type="number"
                id="bunchWeight"
                name="bunchWeight"
                value={formData.bunchWeight}
                onChange={handleChange}
                step="0.001"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="sandWeight">Sand Weight (kg)</label>
              <input
                type="number"
                id="sandWeight"
                name="sandWeight"
                value={formData.sandWeight}
                onChange={handleChange}
                step="0.001"
              />
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="materialGrade">Material Grade</label>
            <input
              type="text"
              id="materialGrade"
              name="materialGrade"
              value={formData.materialGrade}
              onChange={handleChange}
              placeholder="e.g., Grade A, Premium, Standard"
            />
          </div>
          
          <div className="form-group product-cores-section">
            <label>Product Cores</label>
            <div className="cores-list">
              {formData.productCores.map((core, index) => (
                <div key={index} className="core-item">
                  <div className="core-name-field">
                    <label>Core Name</label>
                    <select
                      value={core.coreName}
                      onChange={(e) => handleCoreChange(index, 'coreName', e.target.value)}
                      required
                    >
                      <option value="">Select Core</option>
                      {availableCores.map((coreName, idx) => (
                        <option key={idx} value={coreName}>{coreName}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="per-piece-field">
                    <label>Per Piece Core</label>
                    <input
                      type="number"
                      value={core.perPieceCore}
                      onChange={(e) => handleCoreChange(index, 'perPieceCore', e.target.value)}
                      step="0.001"
                      required
                    />
                  </div>
                  
                  <button 
                    type="button" 
                    className="remove-core-btn"
                    onClick={() => removeCore(index)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              
              <button 
                type="button" 
                className="add-core-btn"
                onClick={addCore}
              >
                <Plus size={16} /> Add Core
              </button>
            </div>
          </div>
          
          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="submit-btn">
              {product ? 'Update' : 'Add'} Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;