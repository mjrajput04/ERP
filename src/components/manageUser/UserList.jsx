import React, { useState, useEffect } from 'react';
import { manageUserService } from '../../services/manageUserService';

const UserList = ({ onEdit, refreshTrigger }) => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await manageUserService.getAll();
        setUsers(response.data);
      } catch (error) {
        console.error('Error loading users:', error);
      }
    };

    loadUsers();
  }, [refreshTrigger]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await manageUserService.delete(id);
        setUsers(users.filter(user => user.id !== id));
        alert('User deleted successfully!');
      } catch (error) {
        alert('Failed to delete user');
        console.error('Error deleting user:', error);
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB');
  };

  if (users.length === 0) {
    return (
      <div className="user-list">
        <h3>User List</h3>
        <div className="no-records">No users found</div>
      </div>
    );
  }

  return (
    <div className="user-list">
      <h3>User List</h3>
      
      <table className="user-table">
        <thead>
          <tr>
            <th>User Name</th>
            <th>Full Name</th>
            <th>Phone Number</th>
            <th>Roles</th>
            <th>Created Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.id}>
              <td>{user.username}</td>
              <td>{user.fullName}</td>
              <td>{user.phoneNumber || '-'}</td>
              <td>{user.roles ? (typeof user.roles === 'string' && user.roles.startsWith('[') ? JSON.parse(user.roles).join(', ') : user.roles) : '-'}</td>
              <td>{formatDate(user.createdAt)}</td>
              <td className="action-buttons">
                <button 
                  className="edit-btn"
                  onClick={() => onEdit(user)}
                >
                  Edit
                </button>
                <button 
                  className="delete-btn"
                  onClick={() => handleDelete(user.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UserList;