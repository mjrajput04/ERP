import React, { useState, useEffect } from 'react';
import meltingService from '../../services/meltingService';
import MeltingBatchForm from './MeltingBatchForm';

const MeltingBatchList = () => {
  const [batches, setBatches] = useState([]);
  const [filteredBatches, setFilteredBatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedMetals, setExpandedMetals] = useState({});

  useEffect(() => {
    loadBatches();
  }, []);

  const loadBatches = async () => {
    try {
      setLoading(true);
      const response = await meltingService.getBatches();
      setBatches(response.data);
      setFilteredBatches(response.data);
    } catch (error) {
      console.error('Error loading batches:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (batch) => {
    setEditingBatch(batch);
    setShowEditForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this melting batch?')) {
      try {
        await meltingService.deleteBatch(id);
        loadBatches();
      } catch (error) {
        console.error('Error deleting batch:', error);
      }
    }
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    if (value.trim() === '') {
      setFilteredBatches(batches);
    } else {
      const filtered = batches.filter(batch => 
        batch.partId && batch.partId.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredBatches(filtered);
    }
  };

  const toggleMetalsView = (batchId) => {
    setExpandedMetals(prev => ({
      ...prev,
      [batchId]: !prev[batchId]
    }));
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

  const formatTime = (timeString) => {
    if (!timeString) return '';
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  if (loading) return <div className="loading">Loading melting batches...</div>;

  if (showEditForm) {
    return (
      <MeltingBatchForm
        batchToEdit={editingBatch}
        onSave={handleSaveEdit}
        onCancel={handleCancelEdit}
      />
    );
  }

  return (
    <div className="melting-batch-list">
      <h3>Melting Batches</h3>
      <div className="search-container">
        <input
          type="text"
          placeholder="Search by Part ID..."
          value={searchTerm}
          onChange={handleSearch}
          className="search-input"
        />
      </div>
      <div className="batches-table">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Heat Code</th>
              <th>Part ID</th>
              <th>Date</th>
              <th>Furnace No.</th>
              <th>Linning No.</th>
              <th>Shift</th>
              <th>Operator</th>
              <th>Furnace On Time</th>
              <th>Furnace Off Time</th>
              <th>Tapping Temp</th>
              <th>Metals</th>
              <th>Temperature Tips</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredBatches.map((batch, index) => (
              <React.Fragment key={batch.id}>
                <tr>
                  <td>{index + 1}</td>
                  <td>{batch.heatCode}</td>
                  <td>{batch.partId || 'N/A'}</td>
                  <td>{formatDate(batch.date)}</td>
                  <td>{batch.furnaceNumber}</td>
                  <td>{batch.liningNumber}</td>
                  <td>{batch.shift}</td>
                  <td>{batch.operatorName}</td>
                  <td>{formatTime(batch.furnaceOnTime)}</td>
                  <td>{formatTime(batch.furnaceOffTime)}</td>
                  <td>{batch.tappingTemperature}</td>
                  <td>
                    <button 
                      className="show-metals-btn"
                      onClick={() => toggleMetalsView(batch.id)}
                    >
                      {expandedMetals[batch.id] ? 'Hide' : 'Show'}
                    </button>
                  </td>
                  <td>
                    <div className="tips-list">
                      {batch.selectedTappingTips.map((tip, index) => (
                        <div key={index} className="tip-item">
                          {tip.tipName}: {tip.quantityPieces} pcs
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="actions">
                    <button className="delete" onClick={() => handleDelete(batch.id)}>Delete</button>
                  </td>
                </tr>
                {expandedMetals[batch.id] && (
                  <tr className="materials-expanded-row">
                    <td colSpan="14">
                      <div className="materials-dropdown">
                        <strong>Used Materials:</strong>
                        <table className="materials-table">
                          <tbody>
                            {Array.from({ length: Math.ceil(batch.selectedMetals.length / 3) }, (_, rowIndex) => (
                              <tr key={rowIndex}>
                                {batch.selectedMetals.slice(rowIndex * 3, rowIndex * 3 + 3).map((metal, colIndex) => (
                                  <td key={colIndex} className="material-cell">
                                    <span className="material-name">{metal.materialName}</span>
                                    <span className="material-quantity">{metal.quantityKg.toFixed(3)} kg</span>
                                  </td>
                                ))}
                                {/* Fill empty cells if needed */}
                                {Array.from({ length: 3 - (batch.selectedMetals.slice(rowIndex * 3, rowIndex * 3 + 3).length) }, (_, emptyIndex) => (
                                  <td key={`empty-${emptyIndex}`} className="material-cell empty"></td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
        {filteredBatches.length === 0 && (
          <div className="no-data">
            {searchTerm ? `No melting batches found matching "${searchTerm}".` : 'No melting batches found. Create your first batch!'}
          </div>
        )}
      </div>
    </div>
  );
};

export default MeltingBatchList;