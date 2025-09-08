import React, { useState } from 'react';
import UserForm from './UserForm';
import UserList from './UserList';
import './ManageUser.css';

const ManageUser = () => {
  const [activeTab, setActiveTab] = useState('form');
  const [editingUser, setEditingUser] = useState(null);
  const [refreshList, setRefreshList] = useState(0);

  const handleUserAdded = () => {
    setRefreshList(prev => prev + 1);
    setActiveTab('list');
    setEditingUser(null);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setActiveTab('form');
  };

  return (
    <div className="manage-user">
      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'form' ? 'active' : ''}`}
          onClick={() => setActiveTab('form')}
        >
          Add User
        </button>
        <button 
          className={`tab ${activeTab === 'list' ? 'active' : ''}`}
          onClick={() => setActiveTab('list')}
        >
          User List
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'form' && (
          <UserForm 
            onUserAdded={handleUserAdded}
            editingUser={editingUser}
          />
        )}
        {activeTab === 'list' && (
          <UserList 
            onEdit={handleEdit}
            refreshTrigger={refreshList}
          />
        )}
      </div>
    </div>
  );
};

export default ManageUser;