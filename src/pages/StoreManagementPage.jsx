import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X, Package } from 'lucide-react';
import MaterialList from '../components/store/MaterialList';
import MaterialForm from '../components/store/MaterialForm';
import { materialService } from '../services/materialService';
import '../components/store/Store.css';

const StoreManagementPage = () => {
  const navigate = useNavigate();
  const [materials, setMaterials] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentMaterial, setCurrentMaterial] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMaterials();
  }, [searchTerm]);

  const fetchMaterials = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await materialService.getAll(searchTerm);
      setMaterials(response.data);
    } catch (err) {
      setError('Failed to fetch materials. Please try again.');
      console.error('Error fetching materials:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
  };

  const handleAddMaterial = () => {
    setCurrentMaterial(null);
    setIsModalOpen(true);
  };

  const handleEditMaterial = (material) => {
    setCurrentMaterial(material);
    setIsModalOpen(true);
  };

  const handleDeleteMaterial = async (id) => {
    if (!window.confirm('Are you sure you want to delete this material?')) return;

    setIsLoading(true);
    try {
      await materialService.delete(id);
      setMaterials(materials.filter(material => material.id !== id));
      showToast('Material deleted successfully');
    } catch (err) {
      setError('Failed to delete material. Please try again.');
      console.error('Error deleting material:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    setIsLoading(true);
    try {
      if (formData.id) {
        await materialService.update(formData.id, formData);
        setMaterials(materials.map(material => 
          material.id === formData.id ? { ...formData, id: formData.id } : material
        ));
        showToast('Material updated successfully');
      } else {
        const response = await materialService.create(formData);
        setMaterials([...materials, response.data]);
        showToast('Material added successfully');
      }
      setIsModalOpen(false);
    } catch (err) {
      setError('Failed to save material. Please try again.');
      console.error('Error saving material:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (message) => {
    alert(message);
  };

  return (
    <div className="store-management">
      <div className="store-header">
        <h1>Materials Store</h1>
        <div className="header-buttons">
          {/* <button className="add-button" onClick={handleAddMaterial}>
            <Plus size={16} /> Add Material
          </button> */}
          <button className="inventory-button" onClick={() => navigate('/inventory-management')}>
            <Plus size={16} /> Add Material
          </button>
        </div>
      </div>

      <div className="search-container">
        <form onSubmit={handleSearchSubmit}>
          <input
            type="text"
            placeholder="Search items..."
            value={searchTerm}
            onChange={handleSearch}
            className="search-input"
          />
        </form>
      </div>

      {error && <div className="error-message">{error}</div>}

      {isLoading ? (
        <div className="loading">Loading...</div>
      ) : (
        <MaterialList 
          materials={materials} 
          onEdit={handleEditMaterial} 
          onDelete={handleDeleteMaterial} 
        />
      )}

      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">
                {currentMaterial ? 'Edit' : 'Add'} Material
              </h2>
              <button className="close-button" onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <MaterialForm 
              material={currentMaterial} 
              onSubmit={handleSubmit} 
              onCancel={() => setIsModalOpen(false)} 
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default StoreManagementPage;