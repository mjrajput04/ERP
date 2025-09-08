import { useState } from 'react';
import { Edit, Trash2, ChevronDown, ChevronRight } from 'lucide-react';

const SandMaterialSetList = ({ materialSets, onEdit, onDelete }) => {
  const [expandedSet, setExpandedSet] = useState(null);

  if (materialSets.length === 0) {
    return <div className="no-items">No sand material sets found</div>;
  }

  const toggleExpanded = (setId) => {
    setExpandedSet(expandedSet === setId ? null : setId);
  };

  const renderMaterials = (materials) => {
    if (!materials || materials.length === 0) return <div className="no-materials">No materials</div>;
    return (
      <div className="materials-detail">
        {materials.map((material, index) => (
          <div key={index} className="material-detail-item">
            <span className="material-name">{material.materialName}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="material-set-list">
      <table className="material-set-table">
        <thead>
          <tr>
            <th>Set Name</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {materialSets.map((set) => (
            <>
              <tr key={set.id} className="set-row">
                <td className="set-name-cell">
                  <button 
                    className="expand-btn"
                    onClick={() => toggleExpanded(set.id)}
                  >
                    {expandedSet === set.id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    <span className="set-name">{set.name}</span>
                  </button>
                </td>
                <td className="action-buttons">
                  <button 
                    className="edit-btn" 
                    onClick={() => onEdit(set)}
                    aria-label="Edit sand material set"
                  >
                    <Edit size={16} />
                  </button>
                  <button 
                    className="delete-btn" 
                    onClick={() => onDelete(set.id)}
                    aria-label="Delete sand material set"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
              {expandedSet === set.id && (
                <tr key={`${set.id}-materials`} className="materials-row">
                  <td colSpan="2" className="materials-cell">
                    {renderMaterials(set.materials)}
                  </td>
                </tr>
              )}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SandMaterialSetList;