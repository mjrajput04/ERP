import React, { useState, useEffect } from 'react';
import KnockoutForm from './KnockoutForm';
import KnockoutList from './KnockoutList';
import knockoutService from '../../services/knockoutService';
import './Knockout.css';

const Knockout = () => {
  const [activeTab, setActiveTab] = useState('create-batch');
  const [initialized, setInitialized] = useState(false);
  useEffect(() => {
    setInitialized(true);
  }, []);



  // Handle successful save
  const handleSave = () => {
    // Switch to view tab after saving
    setActiveTab('batch-list');
  };

  if (!initialized) {
    return (
      <div className="knockout-module">
        <div className="loading">Initializing Knockout Module...</div>
      </div>
    );
  }
  
  return (
    <div className="knockout-module">
      <div className="knockout-header">
        <h2>Knockout Module</h2>
        <div className="tab-buttons">
          <button 
            className={activeTab === 'create-batch' ? 'active' : ''}
            onClick={() => setActiveTab('create-batch')}
          >
            Create Knockout Entry
          </button>
          <button 
            className={activeTab === 'batch-list' ? 'active' : ''}
            onClick={() => setActiveTab('batch-list')}
          >
            View Knockout Records
          </button>
        </div>
      </div>

      <div className="tab-content">
        {activeTab === 'create-batch' && (
          <KnockoutForm 
            onKnockoutAdded={handleSave}
          />
        )}
        {activeTab === 'batch-list' && (
          <KnockoutList />
        )}
      </div>


    </div>
  );
};

export default Knockout;