import { Edit, Trash2, Eye } from 'lucide-react';
import { format } from 'date-fns';
import axios from 'axios';

const PurchaseOrderList = ({ purchaseOrders, onView, onEdit, onDelete }) => {
  if (purchaseOrders.length === 0) {
    return <div className="no-purchase-orders">No purchase orders found</div>;
  }

  // Calculate total parts for each purchase order
  const calculateTotalParts = (items) => {
    return items.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <div className="po-list-container">
      <table className="po-table">
        <thead>
          <tr>
            <th>PO Number</th>
            <th>Customer Name</th>
            <th>Part Name</th>
            <th>Delivery Date</th>
            <th>Ordered Qty</th>
            <th>Dispatched Qty</th>
            <th>Remaining Qty</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {purchaseOrders.map((po) => (
            <tr key={po.id}>
              <td>{po.poNumber}</td>
              <td>{po.customer ? po.customer.name : 'Unknown'}</td>
              <td>
                {po.items && po.items.length > 0 
                  ? po.items.map((item, idx) => (
                      <div key={idx} className="part-item">{item.partName}</div>
                    ))
                  : '-'}
              </td>
              <td>{format(new Date(po.deliveryDate), 'dd/MM/yyyy')}</td>
              <td>
                {po.items && po.items.length > 0 
                  ? po.items.map((item, idx) => (
                      <div key={idx} className="part-quantity">{item.orderedQuantity || item.quantity}</div>
                    ))
                  : '0'}
              </td>
              <td>
                {po.items && po.items.length > 0 
                  ? po.items.map((item, idx) => (
                      <div key={idx} className="part-quantity dispatched">{item.dispatchedQuantity || 0}</div>
                    ))
                  : '0'}
              </td>
              <td>
                {po.items && po.items.length > 0 
                  ? po.items.map((item, idx) => (
                      <div key={idx} className={`part-quantity remaining ${(item.remainingQuantity || item.quantity) <= 0 ? 'completed' : ''}`}>
                        {item.remainingQuantity !== undefined ? item.remainingQuantity : item.quantity}
                      </div>
                    ))
                  : '0'}
              </td>
              <td className="action-buttons">
                <button 
                  className="view-btn" 
                  onClick={() => onView(po)}
                  aria-label="View purchase order"
                >
                  <Eye size={16} />
                </button>
                <button 
                  className="edit-btn" 
                  onClick={() => onEdit(po)}
                  aria-label="Edit purchase order"
                >
                  <Edit size={16} />
                </button>
                <button 
                  className="delete-btn" 
                  onClick={() => onDelete(po.id)}
                  aria-label="Delete purchase order"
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

export default PurchaseOrderList;