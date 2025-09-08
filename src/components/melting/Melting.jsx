import React, { useState, useEffect } from 'react';
import MeltingBatchForm from './MeltingBatchForm';
import MeltingBatchList from './MeltingBatchList';
import meltingService from '../../services/meltingService';
import './Melting.css';

const Melting = () => {
  const [activeTab, setActiveTab] = useState('create-batch');
  const [initialized, setInitialized] = useState(false);
  
  useEffect(() => {
    // Check if we have metals and parts available
    const checkInitialData = async () => {
      try {
        console.log('Checking for metals in store...');
        const metalsResponse = await meltingService.getMetals();
        
        // Removed metals check notification
        
        console.log('Checking for parts...');
        const partsResponse = await meltingService.getAllParts();
        
        if (partsResponse.data.length === 0) {
          alert('No parts found in the system. Please create production plans first.');
        }
        
        setInitialized(true);
      } catch (error) {
        console.error('Error checking initial data:', error);
        setInitialized(true); // Continue anyway
      }
    };
    
    checkInitialData();
  }, []);

  if (!initialized) {
    return (
      <div className="melting-module">
        <div className="loading">Initializing Melting Module...</div>
      </div>
    );
  }
  
  return (
    <div className="melting-module">
      <div className="melting-header">
        <h2>Melting Module</h2>
        <div className="tab-buttons">
          <button 
            className={activeTab === 'create-batch' ? 'active' : ''}
            onClick={() => setActiveTab('create-batch')}
          >
            Create Melting Batch
          </button>
          <button 
            className={activeTab === 'batch-list' ? 'active' : ''}
            onClick={() => setActiveTab('batch-list')}
          >
            View Melting Batches
          </button>
        </div>
      </div>

      <div className="tab-content">
        {activeTab === 'create-batch' && <MeltingBatchForm />}
        {activeTab === 'batch-list' && <MeltingBatchList />}
      </div>
    </div>
  );
};

export default Melting;