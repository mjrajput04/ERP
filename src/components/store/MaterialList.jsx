import { Edit, Trash2 } from 'lucide-react';

const MaterialList = ({ materials, onEdit, onDelete }) => {
  const formatUsedFor = (usedForJson) => {
    try {
      const usedFor = JSON.parse(usedForJson);
      return usedFor.join(', ');
    } catch {
      return usedForJson;
    }
  };

  return (
    <div className="store-list-container">
      {materials.length === 0 ? (
        <div className="no-items">No materials found</div>
      ) : (
        <table className="store-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Unit</th>
              <th>Stock</th>
              <th>Used For</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {materials.map((material) => (
              <tr key={material.id}>
                <td>{material.name}</td>
                <td>{material.unit}</td>
                <td>{material.stock.toFixed(3)}</td>
                <td>{formatUsedFor(material.usedFor)}</td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="edit-btn"
                      onClick={() => onEdit(material)}
                      title="Edit"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => onDelete(material.id)}
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default MaterialList;