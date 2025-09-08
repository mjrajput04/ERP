import { useState, useEffect } from 'react';
import productService from './services/productService';
import './ProductionPlan.css';

function ProductionPlan() {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [draggedItem, setDraggedItem] = useState(null);
  
  useEffect(() => {
    fetchParts();
  }, []);
  
  const fetchParts = async () => {
    try {
      const response = await fetch('http://69.62.80.180:5001/api/parts');
      if (!response.ok) {
        throw new Error('Failed to fetch parts');
      }
      const data = await response.json();
      setParts(data);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleDragStart = (e, part) => {
    setDraggedItem(part);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetPart) => {
    e.preventDefault();
    
    if (draggedItem === null) return;
    
    const updatedParts = [...parts];
    
    // Swap sequences
    const draggedIndex = updatedParts.findIndex(p => p.id === draggedItem.id);
    const targetIndex = updatedParts.findIndex(p => p.id === targetPart.id);
    
    const draggedSequence = updatedParts[draggedIndex].sequence;
    updatedParts[draggedIndex].sequence = updatedParts[targetIndex].sequence;
    updatedParts[targetIndex].sequence = draggedSequence;
    
    // Sort by sequence
    updatedParts.sort((a, b) => a.sequence - b.sequence);
    
    setParts(updatedParts);
    setDraggedItem(null);
  };

  const saveSequence = async () => {
    try {
      // Prepare data for API
      const sequenceData = parts.map(part => ({
        id: part.id,
        sequence: part.sequence
      }));
      
      const result = await productService.setProductionSequence(sequenceData);
      alert('Sequence saved successfully!');
      console.log('Saved sequence:', result);
    } catch (err) {
      alert(`Error: ${err.message}`);
      console.error(err);
    }
  };
  
  const setAutoSequence = () => {
    if (parts.length === 0) return;
    
    const updatedParts = [...parts].map((part, index) => ({
      ...part,
      sequence: index + 1
    }));
    
    setParts(updatedParts);
    alert('Parts have been automatically sequenced. Click Save Sequence to persist changes.');
  };

  if (loading) {
    return <div className="loading">Loading parts...</div>;
  }
  
  if (error) {
    return <div className="error">Error: {error}</div>;
  }
  
  return (
    <div className="production-plan">
      <h2>Production Plan</h2>
      <p>Drag and drop parts to reorder them, then click "Save Sequence"</p>
      <div className="parts-list">
        <div className="parts-header">
          <span>Sequence</span>
          <span>Part Name</span>
        </div>
        {parts.map(part => (
          <div 
            key={part.id}
            className="part-item"
            draggable
            onDragStart={(e) => handleDragStart(e, part)}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, part)}
          >
            <span className="sequence">{part.sequence}</span>
            <span className="part-name">{part.name}</span>
          </div>
        ))}
      </div>
      <div className="button-group">
        <button className="auto-sequence-btn" onClick={setAutoSequence}>
          Set in Sequence
        </button>
        <button className="save-sequence-btn" onClick={saveSequence}>
          Save Sequence
        </button>
      </div>
    </div>
  );
}

export default ProductionPlan;