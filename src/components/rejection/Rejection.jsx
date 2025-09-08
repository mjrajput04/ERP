import React, { useState, useEffect } from 'react';
import RejectionForm from './RejectionForm';
import RejectionList from './RejectionList';
import rejectionService from '../../services/rejectionService';
import './Rejection.css';

const Rejection = () => {
  const [activeTab, setActiveTab] = useState('create-record');
  const [editingRecord, setEditingRecord] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Check if we have process parts available
    const checkInitialData = async () => {
      try {
        console.log('Checking for process parts...');
        const partsResponse = await rejectionService.getAllProcessParts();
        
        if (partsResponse.length === 0) {
          alert('No process parts found. Please create process records first.');
        }
        
        setInitialized(true);
      } catch (error) {
        console.error('Error checking initial data:', error);
        setInitialized(true); // Continue anyway
      }
    };
    
    checkInitialData();
  }, []);

  const handleRejectionAdded = () => {
    setEditingRecord(null);
    setRefreshTrigger(prev => prev + 1);
    // Switch to view tab after saving
    setActiveTab('record-list');
  };

  const handleEditRejection = (rejection) => {
    setEditingRecord(rejection);
    setActiveTab('create-record'); // Switch to create tab when editing
  };

  const handleCancelEdit = () => {
    setEditingRecord(null);
  };

  if (!initialized) {
    return (
      <div className="rejection-module">
        <div className="loading">Initializing Rejection Module...</div>
      </div>
    );
  }

  return (
    <div className="rejection-module">
      <div className="rejection-header">
        <h2>Rejection Module</h2>
        <div className="tab-buttons">
          <button 
            className={activeTab === 'create-record' ? 'active' : ''}
            onClick={() => setActiveTab('create-record')}
          >
            Create Rejection Record
          </button>
          <button 
            className={activeTab === 'record-list' ? 'active' : ''}
            onClick={() => setActiveTab('record-list')}
          >
            View Rejection Records
          </button>
        </div>
      </div>
      
      <div className="tab-content">
        {activeTab === 'create-record' && (
          <RejectionForm 
            onRejectionAdded={handleRejectionAdded} 
            editingRecord={editingRecord}
            onCancelEdit={handleCancelEdit}
          />
        )}
        
        {activeTab === 'record-list' && (
          <RejectionList 
            onEditRejection={handleEditRejection} 
            refreshTrigger={refreshTrigger} 
          />
        )}
      </div>
    </div>
  );
};

export default Rejection;