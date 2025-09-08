import React, { useState } from 'react';
import InventoryForm from './InventoryForm';
import InventoryList from './InventoryList';
import './InventoryManagement.css';

const InventoryManagement = () => {
  const [activeTab, setActiveTab] = useState('form');
  const [editingRecord, setEditingRecord] = useState(null);
  const [refreshList, setRefreshList] = useState(0);

  const handleMaterialAdded = () => {
    setRefreshList(prev => prev + 1);
    setActiveTab('list');
    setEditingRecord(null);
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    setActiveTab('form');
  };

  return (
    <div className="inventory-management">
      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'form' ? 'active' : ''}`}
          onClick={() => setActiveTab('form')}
        >
          Add Material
        </button>
        <button 
          className={`tab ${activeTab === 'list' ? 'active' : ''}`}
          onClick={() => setActiveTab('list')}
        >
          Material List
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'form' && (
          <InventoryForm 
            onMaterialAdded={handleMaterialAdded}
            editingRecord={editingRecord}
          />
        )}
        {activeTab === 'list' && (
          <InventoryList 
            onEdit={handleEdit}
            refreshTrigger={refreshList}
          />
        )}
      </div>
    </div>
  );
};

export default InventoryManagement;