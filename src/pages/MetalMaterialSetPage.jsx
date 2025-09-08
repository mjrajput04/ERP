import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import MetalMaterialSetForm from '../components/metalMaterialSet/MetalMaterialSetForm';
import MetalMaterialSetList from '../components/metalMaterialSet/MetalMaterialSetList';
import { metalMaterialSetAPI } from '../services/metalMaterialSetService';
import '../components/metalMaterialSet/MetalMaterialSet.css';

const MetalMaterialSetPage = () => {
  const [materialSets, setMaterialSets] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentSet, setCurrentSet] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMaterialSets();
  }, []);

  const fetchMaterialSets = async () => {
    setIsLoading(true);
    try {
      const response = await metalMaterialSetAPI.getAll();
      setMaterialSets(response.data);
    } catch (err) {
      setError('Failed to fetch material sets');
      console.error('Error fetching material sets:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSet = () => {
    setCurrentSet(null);
    setIsModalOpen(true);
  };

  const handleEditSet = (set) => {
    setCurrentSet(set);
    setIsModalOpen(true);
  };

  const handleDeleteSet = async (id) => {
    if (!window.confirm('Are you sure you want to delete this material set?')) return;

    try {
      await metalMaterialSetAPI.delete(id);
      setMaterialSets(materialSets.filter(set => set.id !== id));
      alert('Material set deleted successfully');
    } catch (err) {
      setError('Failed to delete material set');
      console.error('Error deleting material set:', err);
    }
  };

  const handleSubmit = async (formData) => {
    setIsLoading(true);
    try {
      if (formData.id) {
        await metalMaterialSetAPI.update(formData.id, formData);
        setMaterialSets(materialSets.map(set => 
          set.id === formData.id ? formData : set
        ));
        alert('Material set updated successfully');
      } else {
        const response = await metalMaterialSetAPI.create(formData);
        setMaterialSets([...materialSets, response.data]);
        alert('Material set created successfully');
      }
      setIsModalOpen(false);
    } catch (err) {
      setError('Failed to save material set');
      console.error('Error saving material set:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="metal-material-set-page">
      <div className="page-header">
        <h1>Metal Material Set</h1>
        <button className="add-button" onClick={handleAddSet}>
          <Plus size={16} /> Add Material Set
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {isLoading ? (
        <div className="loading">Loading...</div>
      ) : (
        <MetalMaterialSetList 
          materialSets={materialSets}
          onEdit={handleEditSet}
          onDelete={handleDeleteSet}
        />
      )}

      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <MetalMaterialSetForm
              materialSet={currentSet}
              onSubmit={handleSubmit}
              onCancel={() => setIsModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MetalMaterialSetPage;