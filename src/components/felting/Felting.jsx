import React, { useState } from 'react';
import FeltingForm from './FeltingForm';
import FeltingList from './FeltingList';
import './Felting.css';

const Felting = () => {
  const [activeTab, setActiveTab] = useState('create-felting');
  const [editingRecord, setEditingRecord] = useState(null);
  const [refreshList, setRefreshList] = useState(false);

  const handleFeltingAdded = () => {
    setRefreshList(prev => !prev);
    setEditingRecord(null);
    // Switch to the list tab after adding a record
    setActiveTab('felting-list');
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    // Switch to the create tab for editing
    setActiveTab('create-felting');
  };

  return (
    <div className="felting-module">
      <div className="felting-header">
        <h2>Felting Module</h2>
        <div className="tab-buttons">
          <button 
            className={activeTab === 'create-felting' ? 'active' : ''}
            onClick={() => setActiveTab('create-felting')}
          >
            {editingRecord ? 'Edit Felting Record' : 'Create Felting Record'}
          </button>
          <button 
            className={activeTab === 'felting-list' ? 'active' : ''}
            onClick={() => {
              setActiveTab('felting-list');
              setEditingRecord(null);
            }}
          >
            View Felting Records
          </button>
        </div>
      </div>

      <div className="tab-content">
        {activeTab === 'create-felting' && (
          <FeltingForm 
            onFeltingAdded={handleFeltingAdded} 
            editingRecord={editingRecord} 
          />
        )}
        {activeTab === 'felting-list' && (
          <FeltingList 
            onEdit={handleEdit} 
            key={refreshList.toString()} 
          />
        )}
      </div>
    </div>
  );
};

export default Felting;