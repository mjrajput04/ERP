import { X } from 'lucide-react';
import { format } from 'date-fns';

const PurchaseOrderView = ({ purchaseOrder, onClose }) => {
  if (!purchaseOrder) return null;

  return (
    <div className="modal-overlay">
      <div className="po-view-modal">
        <div className="modal-header">
          <h3>Purchase Order Details</h3>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        
        <div className="po-view-content">
          <div className="po-view-section">
            <h4>Purchase Order Information</h4>
            <div className="po-view-row">
              <div className="po-view-label">PO Number:</div>
              <div className="po-view-value">{purchaseOrder.poNumber}</div>
            </div>
            <div className="po-view-row">
              <div className="po-view-label">Customer:</div>
              <div className="po-view-value">{purchaseOrder.customer?.name || 'Unknown'}</div>
            </div>
            <div className="po-view-row">
              <div className="po-view-label">Contact Person:</div>
              <div className="po-view-value">{purchaseOrder.customer?.contactPerson || '-'}</div>
            </div>
            <div className="po-view-row">
              <div className="po-view-label">Email:</div>
              <div className="po-view-value">{purchaseOrder.customer?.email || '-'}</div>
            </div>
            <div className="po-view-row">
              <div className="po-view-label">Phone:</div>
              <div className="po-view-value">{purchaseOrder.customer?.phone || '-'}</div>
            </div>
            <div className="po-view-row">
              <div className="po-view-label">Address:</div>
              <div className="po-view-value">{purchaseOrder.customer?.address || '-'}</div>
            </div>
            <div className="po-view-row">
              <div className="po-view-label">GST Number:</div>
              <div className="po-view-value">{purchaseOrder.customer?.gstNumber || '-'}</div>
            </div>
            <div className="po-view-row">
              <div className="po-view-label">Delivery Date:</div>
              <div className="po-view-value">{format(new Date(purchaseOrder.deliveryDate), 'dd/MM/yyyy')}</div>
            </div>
          </div>
          
          <div className="po-view-section">
            <h4>Order Items</h4>
            <table className="po-items-table">
              <thead>
                <tr>
                  <th>Part ID</th>
                  <th>Part Name</th>
                  <th>Quantity</th>
                </tr>
              </thead>
              <tbody>
                {purchaseOrder.items.map((item, index) => (
                  <tr key={index}>
                    <td>{item.partId}</td>
                    <td>{item.partName}</td>
                    <td>{item.orderedQuantity || item.quantity || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        <div className="modal-footer">
          <button className="close-view-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default PurchaseOrderView;