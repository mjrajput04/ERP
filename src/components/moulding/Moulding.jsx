import React, { useState, useEffect } from 'react';
import MouldingForm from './MouldingForm';
import MouldingList from './MouldingList';
import mouldingService from '../../services/mouldingService';
import './Moulding.css';

const Moulding = () => {
  const [activeTab, setActiveTab] = useState('create-batch');
  const [initialized, setInitialized] = useState(false);
  const [editingMoulding, setEditingMoulding] = useState(null);
  
  useEffect(() => {
    setInitialized(true);
  }, []);

  // Handle edit moulding
  const handleEdit = (moulding) => {
    setEditingMoulding(moulding);
    setActiveTab('create-batch'); // Switch to create tab when editing
  };

  // Handle cancel edit
  const handleCancelEdit = () => {
    setEditingMoulding(null);
  };

  // Handle successful save
  const handleSave = () => {
    setEditingMoulding(null);
    // Optionally switch to view tab after saving
    setActiveTab('batch-list');
  };

  if (!initialized) {
    return (
      <div className="moulding-module">
        <div className="loading">Initializing Moulding Module...</div>
      </div>
    );
  }
  
  return (
    <div className="moulding-module">
      <div className="moulding-header">
        <h2>Moulding Module</h2>
        <div className="tab-buttons">
          <button 
            className={activeTab === 'create-batch' ? 'active' : ''}
            onClick={() => setActiveTab('create-batch')}
          >
            Create Moulding Batch
          </button>
          <button 
            className={activeTab === 'batch-list' ? 'active' : ''}
            onClick={() => setActiveTab('batch-list')}
          >
            View Moulding Batches
          </button>
        </div>
      </div>

      <div className="tab-content">
        {activeTab === 'create-batch' && (
          <MouldingForm 
            onMouldingAdded={handleSave}
            editingMoulding={editingMoulding}
            onCancelEdit={handleCancelEdit}
          />
        )}
        {activeTab === 'batch-list' && (
          <MouldingList 
            onEdit={handleEdit}
          />
        )}
      </div>
    </div>
  );
};

export default Moulding;