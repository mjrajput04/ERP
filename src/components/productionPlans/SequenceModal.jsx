import { useState } from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';

const SequenceModal = ({ isOpen, onClose, plans, onSaveSequence }) => {
  const [sequencedPlans, setSequencedPlans] = useState([...plans]);

  if (!isOpen) return null;

  const moveUp = (index) => {
    if (index > 0) {
      const newPlans = [...sequencedPlans];
      [newPlans[index], newPlans[index - 1]] = [newPlans[index - 1], newPlans[index]];
      setSequencedPlans(newPlans);
    }
  };

  const moveDown = (index) => {
    if (index < sequencedPlans.length - 1) {
      const newPlans = [...sequencedPlans];
      [newPlans[index], newPlans[index + 1]] = [newPlans[index + 1], newPlans[index]];
      setSequencedPlans(newPlans);
    }
  };

  const handleSave = () => {
    onSaveSequence(sequencedPlans.map(plan => plan.id));
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="sequence-modal">
        <div className="modal-header">
          <h3>Set Production Plan Sequence</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="sequence-list">
          {sequencedPlans.map((plan, index) => (
            <div key={plan.id} className="sequence-item">
              <div className="sequence-info">
                <span className="sequence-number">{index + 1}</span>
                <span className="sequence-part">{plan.partId} - {plan.partName}</span>
                <span className="sequence-po">{plan.poNumber}</span>
              </div>
              <div className="sequence-actions">
                <button 
                  className="sequence-btn up" 
                  onClick={() => moveUp(index)}
                  disabled={index === 0}
                >
                  <ArrowUp size={16} />
                </button>
                <button 
                  className="sequence-btn down" 
                  onClick={() => moveDown(index)}
                  disabled={index === sequencedPlans.length - 1}
                >
                  <ArrowDown size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="modal-footer">
          <button className="cancel-btn" onClick={onClose}>Cancel</button>
          <button className="save-btn" onClick={handleSave}>Save Sequence</button>
        </div>
      </div>
    </div>
  );
};

export default SequenceModal;