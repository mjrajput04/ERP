import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import DispatchList from './DispatchList';
import DispatchForm from './DispatchForm';
import './Dispatch.css';

const Dispatch = () => {
  return (
    <div className="dispatch-container">
      <Routes>
        <Route index element={<DispatchList />} />
        <Route path="create" element={<DispatchForm />} />
        <Route path="edit/:id" element={<DispatchForm />} />
        <Route path="*" element={<Navigate to="/logistics/dispatch" replace />} />
      </Routes>
    </div>
  );
};

export default Dispatch;