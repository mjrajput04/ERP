import { useState, useEffect } from 'react';
import { tappingTipAPI } from '../../services/storeService';
import TappingTipForm from './TappingTipForm';
import TappingTipList from './TappingTipList';
import { Search } from 'lucide-react';

const TappingTipManager = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async (search = '') => {
    try {
      setLoading(true);
      const response = await tappingTipAPI.getAll(search);
      setItems(response.data);
      setError(null);
    } catch (err) {
      console.error('Error loading temperature tips:', err);
      setError('Failed to load temperature tips. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadItems(searchTerm);
  };

  const handleAddNew = () => {
    setEditingItem(null);
    setShowForm(true);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this temperature tip?')) {
      try {
        await tappingTipAPI.delete(id);
        loadItems(searchTerm);
      } catch (err) {
        console.error('Error deleting temperature tip:', err);
        setError('Failed to delete temperature tip. Please try again.');
      }
    }
  };

  const handleSubmit = async (formData) => {
    try {
      if (editingItem) {
        await tappingTipAPI.update(editingItem.id, formData);
      } else {
        await tappingTipAPI.create(formData);
      }
      setShowForm(false);
      loadItems(searchTerm);
    } catch (err) {
      console.error('Error saving temperature tip:', err);
      setError('Failed to save temperature tip. Please try again.');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
  };

  if (loading && items.length === 0) {
    return <div className="loading">Loading temperature tips...</div>;
  }

  return (
    <div className="store-manager">
      <div className="store-header">
        <h3>Temperature Tips Management</h3>
        <div className="store-actions">
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              placeholder="Search temperature tips..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit" className="search-btn">
              <Search size={18} />
            </button>
          </form>
          <button className="add-btn" onClick={handleAddNew}>
            Add New Temperature Tip
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm ? (
        <div className="form-container">
          <h4>{editingItem ? 'Edit Temperature Tip' : 'Add New Temperature Tip'}</h4>
          <TappingTipForm
            item={editingItem}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
          />
        </div>
      ) : (
        <TappingTipList
          items={items}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
};

export default TappingTipManager;