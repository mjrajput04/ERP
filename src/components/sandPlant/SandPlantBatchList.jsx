import React, { useState, useEffect } from 'react';
import { sandPlantService } from '../../services/sandPlantService';
import SandPlantBatchForm from './SandPlantBatchForm';

const SandPlantBatchList = () => {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);

  useEffect(() => {
    loadBatches();
  }, []);

  const loadBatches = async () => {
    try {
      setLoading(true);
      const response = await sandPlantService.getBatches();
      setBatches(response.data);
    } catch (error) {
      console.error('Error loading batches:', error);
      alert('Failed to load batches. Please try refreshing the page.');
      setBatches([]);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (batch) => {
    setEditingBatch(batch);
    setShowEditForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this batch?')) {
      try {
        await sandPlantService.deleteBatch(id);
        loadBatches();
      } catch (error) {
        console.error('Error deleting batch:', error);
      }
    }
  };

  const handleSaveEdit = () => {
    setShowEditForm(false);
    setEditingBatch(null);
    loadBatches();
  };

  const handleCancelEdit = () => {
    setShowEditForm(false);
    setEditingBatch(null);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB');
  };

  // Group batches by date, shift, and operator
  const groupBatches = (batches) => {
    const grouped = [];
    const groups = {};
    
    batches.forEach(batch => {
      const key = `${formatDate(batch.date)}-${batch.shift}-${batch.operatorName}`;
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(batch);
    });
    
    Object.values(groups).forEach(group => {
      group.forEach((batch, index) => {
        grouped.push({
          ...batch,
          isFirstInGroup: index === 0,
          groupSize: group.length
        });
      });
    });
    
    return grouped;
  };

  if (loading) return <div className="loading">Loading batches...</div>;

  if (showEditForm) {
    return (
      <SandPlantBatchForm
        batchToEdit={editingBatch}
        onSave={handleSaveEdit}
        onCancel={handleCancelEdit}
      />
    );
  }

  return (
    <div className="sand-plant-batch-list">
      <h3>Sand Plant Batches</h3>
      <div className="batches-table">
        <table>
          <thead>
            <tr>
              <th style={{textAlign: 'center'}}>Date</th>
              <th style={{textAlign: 'center'}}>Shift</th>
              <th style={{textAlign: 'center'}}>Operator</th>
              <th style={{textAlign: 'center'}}>Mixer</th>
              <th style={{textAlign: 'center'}}>Mixer Value</th>
              <th style={{textAlign: 'center'}}>Final Batch Value</th>
              <th style={{textAlign: 'center'}}>Materials</th>
              <th style={{textAlign: 'center'}}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {groupBatches(batches).map((batch) => (
              <tr key={batch.id}>
                {batch.isFirstInGroup && (
                  <td rowSpan={batch.groupSize} style={{textAlign: 'center', verticalAlign: 'middle'}}>{batch.date ? formatDate(batch.date) : 'N/A'}</td>
                )}
                {batch.isFirstInGroup && (
                  <td rowSpan={batch.groupSize} style={{textAlign: 'center', verticalAlign: 'middle'}}>{batch.shift || 'N/A'}</td>
                )}
                {batch.isFirstInGroup && (
                  <td rowSpan={batch.groupSize} style={{textAlign: 'center', verticalAlign: 'middle'}}>{batch.operatorName || 'N/A'}</td>
                )}
                <td style={{textAlign: 'center'}}>{batch.multiplier1 > 0 ? 'Mixer 1' : 'Mixer 2'}</td>
                <td style={{textAlign: 'center'}}>{(batch.multiplier1 > 0 ? batch.multiplier1 : batch.multiplier2).toFixed(3)}</td>
                <td style={{textAlign: 'center'}}>
                  {(batch.materials || []).reduce((total, material) => total + (material.quantity || 0), 0).toFixed(3)} kg
                </td>
                <td style={{textAlign: 'center'}}>
                  <div className="materials-list">
                    {(batch.materials || []).map((material, index) => (
                      <div key={index} className="material-item">
                        {material.materialName || 'Unknown'}: {(material.quantity || 0).toFixed(3)} kg
                      </div>
                    ))}
                  </div>
                </td>
                <td style={{textAlign: 'center'}}>
                  <button onClick={() => handleEdit(batch)}>Edit</button>
                  <button onClick={() => handleDelete(batch.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {batches.length === 0 && (
          <div className="no-data">No batches found. Create your first batch!</div>
        )}
      </div>
    </div>
  );
};

export default SandPlantBatchList;