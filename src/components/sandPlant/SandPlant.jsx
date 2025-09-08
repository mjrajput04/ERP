import React, { useState } from 'react';
import SandPlantBatchForm from './SandPlantBatchForm';
import SandPlantBatchList from './SandPlantBatchList';
import './SandPlant.css';

const SandPlant = () => {
  const [activeTab, setActiveTab] = useState('create-batch');
  console.log('SandPlant rendering, activeTab:', activeTab);

  return (
    <div className="sand-plant" style={{padding: '20px', minHeight: '100vh', backgroundColor: 'white'}}>
      <div className="sand-plant-header">
        <h2 style={{color: '#333', marginBottom: '20px'}}>Sand Plant Module</h2>
        <div className="tab-buttons" style={{display: 'flex', gap: '10px', borderBottom: '2px solid #e0e0e0'}}>

          <button 
            className={activeTab === 'create-batch' ? 'active' : ''}
            onClick={() => setActiveTab('create-batch')}
            style={{
              padding: '10px 20px',
              border: 'none',
              background: activeTab === 'create-batch' ? '#007bff' : 'none',
              color: activeTab === 'create-batch' ? 'white' : '#333',
              cursor: 'pointer',
              borderRadius: '4px'
            }}
          >
            Create Batch
          </button>
          <button 
            className={activeTab === 'batch-list' ? 'active' : ''}
            onClick={() => setActiveTab('batch-list')}
            style={{
              padding: '10px 20px',
              border: 'none',
              background: activeTab === 'batch-list' ? '#007bff' : 'none',
              color: activeTab === 'batch-list' ? 'white' : '#333',
              cursor: 'pointer',
              borderRadius: '4px'
            }}
          >
            Batch List
          </button>
        </div>
      </div>

      <div className="tab-content" style={{marginTop: '20px'}}>

        {activeTab === 'create-batch' && (
          <div>
            <h3>Create Batch</h3>
            <SandPlantBatchForm />
          </div>
        )}
        {activeTab === 'batch-list' && (
          <div>
            <h3>Batch List</h3>
            <SandPlantBatchList />
          </div>
        )}
      </div>
    </div>
  );
};

export default SandPlant;