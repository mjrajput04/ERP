import React, { useState, useEffect } from 'react';
import { manageUserService } from '../../services/manageUserService';

const UserForm = ({ onUserAdded, editingUser }) => {
  const roleOptions = [
    'Admin', 'Sales & Orders', 'Inventory', 'Core Shop', 'Melting Operator', 
    'Moulding Operator', 'Pouring Operator', 'Knockout', 'Shot Blasting', 
    'Fettling', 'Rejection', 'Sand Plant', 'Dispatch'
  ];

  const [formData, setFormData] = useState({
    username: '',
    fullName: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    roles: []
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingUser) {
      setFormData({
        username: editingUser.username,
        fullName: editingUser.fullName,
        phoneNumber: editingUser.phoneNumber || '',
        password: '',
        confirmPassword: '',
        roles: editingUser.roles ? (typeof editingUser.roles === 'string' && editingUser.roles.startsWith('[') ? JSON.parse(editingUser.roles) : [editingUser.roles]) : []
      });
    }
  }, [editingUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleRoleChange = (role) => {
    const newRoles = formData.roles.includes(role)
      ? formData.roles.filter(r => r !== role)
      : [...formData.roles, role];
    
    setFormData(prev => ({ ...prev, roles: newRoles }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!editingUser && formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    try {
      const userData = {
        username: formData.username,
        fullName: formData.fullName,
        phoneNumber: formData.phoneNumber || null,
        roles: JSON.stringify(formData.roles),
        password: formData.password
      };

      if (editingUser) {
        await manageUserService.update(editingUser.id, { ...userData, id: editingUser.id });
        alert('User updated successfully!');
      } else {
        await manageUserService.create(userData);
        alert('User added successfully!');
      }

      setFormData({
        username: '',
        fullName: '',
        phoneNumber: '',
        password: '',
        confirmPassword: '',
        roles: []
      });

      onUserAdded();
    } catch (error) {
      setError('Failed to save user');
      console.error('Error saving user:', error);
    }
  };

  return (
    <div className="user-form">
      <h3>{editingUser ? 'Edit User' : 'Add New User'}</h3>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="username">User Name</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="fullName">Full Name</label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="phoneNumber">Phone Number</label>
            <input
              type="tel"
              id="phoneNumber"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="Optional"
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required={!editingUser}
              placeholder={editingUser ? "Leave blank to keep current password" : ""}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required={!editingUser || formData.password}
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label>Select Roles</label>
            <div className="checkbox-group">
              {roleOptions.map(role => (
                <label key={role} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.roles.includes(role)}
                    onChange={() => handleRoleChange(role)}
                  />
                  <span>{role}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
        
        <div className="form-actions">
          <button type="submit" className="submit-btn">
            {editingUser ? 'Update' : 'Add'} User
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserForm;