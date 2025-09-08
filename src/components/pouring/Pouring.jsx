import React, { useState, useEffect } from 'react';
import PouringForm from './PouringForm';
import PouringList from './PouringList';
import pouringService from '../../services/pouringService';
import './Pouring.css';

const Pouring = () => {
  const [activeTab, setActiveTab] = useState('create-batch');
  const [initialized, setInitialized] = useState(false);
  const [editingPouring, setEditingPouring] = useState(null);
  
  useEffect(() => {
    setInitialized(true);
  }, []);

  // Handle edit pouring
  const handleEdit = (pouring) => {
    setEditingPouring(pouring);
    setActiveTab('create-batch'); // Switch to create tab when editing
  };

  // Handle cancel edit
  const handleCancelEdit = () => {
    setEditingPouring(null);
  };

  // Handle successful save
  const handleSave = () => {
    setEditingPouring(null);
    // Switch to view tab after saving
    setActiveTab('batch-list');
  };

  if (!initialized) {
    return (
      <div className="pouring-module">
        <div className="loading">Initializing Pouring Module...</div>
      </div>
    );
  }
  
  return (
    <div className="pouring-module">
      <div className="pouring-header">
        <h2>Pouring Module</h2>
        <div className="tab-buttons">
          <button 
            className={activeTab === 'create-batch' ? 'active' : ''}
            onClick={() => setActiveTab('create-batch')}
          >
            Create Pouring Batch
          </button>
          <button 
            className={activeTab === 'batch-list' ? 'active' : ''}
            onClick={() => setActiveTab('batch-list')}
          >
            View Pouring Batches
          </button>
        </div>
      </div>

      <div className="tab-content">
        {activeTab === 'create-batch' && (
          <PouringForm 
            onPouringAdded={handleSave}
            editingPouring={editingPouring}
            onCancelEdit={handleCancelEdit}
          />
        )}
        {activeTab === 'batch-list' && (
          <PouringList 
            onEdit={handleEdit}
          />
        )}
      </div>
    </div>
  );
};

export default Pouring;