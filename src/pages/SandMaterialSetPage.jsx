import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import SandMaterialSetForm from '../components/sandMaterialSet/SandMaterialSetForm';
import SandMaterialSetList from '../components/sandMaterialSet/SandMaterialSetList';
import { sandMaterialSetAPI } from '../services/sandMaterialSetService';
import '../components/sandMaterialSet/SandMaterialSet.css';

const SandMaterialSetPage = () => {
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
      const response = await sandMaterialSetAPI.getAll();
      setMaterialSets(response.data);
    } catch (err) {
      setError('Failed to fetch sand material sets');
      console.error('Error fetching sand material sets:', err);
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
    if (!window.confirm('Are you sure you want to delete this sand material set?')) return;

    try {
      await sandMaterialSetAPI.delete(id);
      setMaterialSets(materialSets.filter(set => set.id !== id));
      alert('Sand material set deleted successfully');
    } catch (err) {
      setError('Failed to delete sand material set');
      console.error('Error deleting sand material set:', err);
    }
  };

  const handleSubmit = async (formData) => {
    setIsLoading(true);
    try {
      if (formData.id) {
        await sandMaterialSetAPI.update(formData.id, formData);
        setMaterialSets(materialSets.map(set => 
          set.id === formData.id ? formData : set
        ));
        alert('Sand material set updated successfully');
      } else {
        const response = await sandMaterialSetAPI.create(formData);
        setMaterialSets([...materialSets, response.data]);
        alert('Sand material set created successfully');
      }
      setIsModalOpen(false);
    } catch (err) {
      setError('Failed to save sand material set');
      console.error('Error saving sand material set:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="sand-material-set-page">
      <div className="page-header">
        <h1>Sand Material Set</h1>
        <button className="add-button" onClick={handleAddSet}>
          <Plus size={16} /> Add Sand Material Set
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {isLoading ? (
        <div className="loading">Loading...</div>
      ) : (
        <SandMaterialSetList 
          materialSets={materialSets}
          onEdit={handleEditSet}
          onDelete={handleDeleteSet}
        />
      )}

      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <SandMaterialSetForm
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

export default SandMaterialSetPage;