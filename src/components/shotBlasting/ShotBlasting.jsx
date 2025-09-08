import React, { useState, useEffect } from 'react';
import ShotBlastingForm from './ShotBlastingForm';
import ShotBlastingList from './ShotBlastingList';
import shotBlastingService from '../../services/shotBlastingService';
import './ShotBlasting.css';

const ShotBlasting = () => {
  const [activeTab, setActiveTab] = useState('create-entry');
  const [initialized, setInitialized] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  
  useEffect(() => {
    setInitialized(true);
  }, []);

  // Handle successful save
  const handleSave = () => {
    // Switch to view tab after saving
    setActiveTab('entry-list');
    setEditingRecord(null);
  };

  // Handle edit request
  const handleEdit = (record) => {
    setEditingRecord(record);
    setActiveTab('create-entry');
  };

  if (!initialized) {
    return (
      <div className="shotblasting-module">
        <div className="loading">Initializing Shot Blasting Module...</div>
      </div>
    );
  }
  
  return (
    <div className="shotblasting-module">
      <div className="shotblasting-header">
        <h2>Shot Blasting Module</h2>
        <div className="tab-buttons">
          <button 
            className={activeTab === 'create-entry' ? 'active' : ''}
            onClick={() => {
              setActiveTab('create-entry');
              setEditingRecord(null);
            }}
          >
            {editingRecord ? 'Edit Shot Blasting Entry' : 'Create Shot Blasting Entry'}
          </button>
          <button 
            className={activeTab === 'entry-list' ? 'active' : ''}
            onClick={() => {
              setActiveTab('entry-list');
              setEditingRecord(null);
            }}
          >
            View Shot Blasting Records
          </button>
        </div>
      </div>

      <div className="tab-content">
        {activeTab === 'create-entry' && (
          <ShotBlastingForm 
            onShotBlastingAdded={handleSave}
            editingRecord={editingRecord}
          />
        )}
        {activeTab === 'entry-list' && (
          <ShotBlastingList 
            onEdit={handleEdit}
          />
        )}
      </div>
    </div>
  );
};

export default ShotBlasting;