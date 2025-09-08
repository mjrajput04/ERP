import { Edit, Trash2 } from 'lucide-react';

const PouringStoreList = ({ items, onEdit, onDelete }) => {
  if (items.length === 0) {
    return <div className="no-items">No items found</div>;
  }

  return (
    <div className="store-list-container">
      <table className="store-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Unit</th>
            <th>Stock</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>{item.streamInculant}</td>
              <td>{item.unit}</td>
              <td style={{ color: item.stock < 0 ? 'red' : 'inherit' }}>{item.stock.toFixed(3)}</td>
              <td className="action-buttons">
                <button 
                  className="edit-btn" 
                  onClick={() => onEdit(item)}
                  aria-label="Edit item"
                >
                  <Edit size={16} />
                </button>
                <button 
                  className="delete-btn" 
                  onClick={() => onDelete(item.id)}
                  aria-label="Delete item"
                >
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PouringStoreList;