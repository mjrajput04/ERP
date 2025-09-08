import { useState, useEffect } from 'react';
import axios from 'axios';
import PurchaseOrderList from '../components/purchaseOrders/PurchaseOrderList';
import PurchaseOrderForm from '../components/purchaseOrders/PurchaseOrderForm';
import PurchaseOrderView from '../components/purchaseOrders/PurchaseOrderView';
import { useToast } from '../components/Toast';
import '../components/purchaseOrders/PurchaseOrders.css';

const PurchaseOrdersPage = () => {
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showView, setShowView] = useState(false);
  const [editPurchaseOrder, setEditPurchaseOrder] = useState(null);
  const [viewPurchaseOrder, setViewPurchaseOrder] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { showToast, ToastContainer } = useToast();

  const fetchPurchaseOrders = async (search = '') => {
    try {
      setLoading(true);
      const response = await axios.get(`http://69.62.80.180:5001/api/purchaseorder${search ? `?search=${search}` : ''}`);
      setPurchaseOrders(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch purchase orders');
      console.error('Error fetching purchase orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchaseOrders();
  }, []);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    fetchPurchaseOrders(e.target.value);
  };

  const handleAddPurchaseOrder = () => {
    setEditPurchaseOrder(null);
    setShowForm(true);
  };

  const handleEditPurchaseOrder = (purchaseOrder) => {
    setEditPurchaseOrder(purchaseOrder);
    setShowForm(true);
  };
  
  const handleViewPurchaseOrder = (purchaseOrder) => {
    setViewPurchaseOrder(purchaseOrder);
    setShowView(true);
  };

  const handleDeletePurchaseOrder = async (id) => {
    if (window.confirm('Are you sure you want to delete this purchase order?')) {
      try {
        await axios.delete(`http://69.62.80.180:5001/api/purchaseorder/${id}`);
        setPurchaseOrders(purchaseOrders.filter(po => po.id !== id));
        showToast('Purchase order deleted successfully', 'success');
      } catch (err) {
        showToast('Failed to delete purchase order', 'error');
        console.error('Error deleting purchase order:', err);
      }
    }
  };

  const handleFormSubmit = async (purchaseOrderData) => {
    try {
      // Create a simplified version of the data
      const simplifiedData = {
        poNumber: purchaseOrderData.poNumber,
        customerId: parseInt(purchaseOrderData.customerId),
        deliveryDate: new Date(purchaseOrderData.deliveryDate).toISOString(),
        items: purchaseOrderData.items.map(item => ({
          partId: item.partId,
          partName: item.partName,
          quantity: parseInt(item.quantity)
        }))
      };
      
      console.log('Submitting simplified data:', JSON.stringify(simplifiedData));
      
      const config = {
        headers: {
          'Content-Type': 'application/json'
        }
      };
      
      if (editPurchaseOrder) {
        await axios.put(
          `http://69.62.80.180:5001/api/purchaseorder/${editPurchaseOrder.id}`, 
          JSON.stringify(simplifiedData), 
          config
        );
        showToast('Purchase order updated successfully', 'success');
      } else {
        const response = await axios.post(
          'http://69.62.80.180:5001/api/purchaseorder', 
          JSON.stringify(simplifiedData), 
          config
        );
        console.log('API response:', response.data);
        showToast('Purchase order added successfully', 'success');
      }
      setShowForm(false);
      fetchPurchaseOrders(searchTerm);
    } catch (err) {
      console.error('Full error:', err);
      console.error('Response data:', err.response?.data);
      const errorMessage = err.response?.data || 'Failed to save purchase order';
      showToast(`Error: ${errorMessage}`, 'error');
    }
  };

  // Using Toast component for notifications

  return (
    <div className="purchase-orders-page">
      <div className="purchase-orders-header">
        <h2>Purchase Orders</h2>
        <button className="add-po-btn" onClick={handleAddPurchaseOrder}>
          Add Purchase Order
        </button>
      </div>

      <div className="search-container">
        <input
          type="text"
          placeholder="Search by PO Number or Customer..."
          value={searchTerm}
          onChange={handleSearch}
          className="search-input"
        />
      </div>

      {loading ? (
        <div className="loading">Loading purchase orders...</div>
      ) : error ? (
        <div className="error">{error}</div>
      ) : (
        <PurchaseOrderList
          purchaseOrders={purchaseOrders}
          onView={handleViewPurchaseOrder}
          onEdit={handleEditPurchaseOrder}
          onDelete={handleDeletePurchaseOrder}
        />
      )}

      {showForm && (
        <PurchaseOrderForm
          purchaseOrder={editPurchaseOrder}
          onSubmit={handleFormSubmit}
          onCancel={() => setShowForm(false)}
        />
      )}
      
      {showView && (
        <PurchaseOrderView
          purchaseOrder={viewPurchaseOrder}
          onClose={() => setShowView(false)}
        />
      )}

      <ToastContainer />
    </div>
  );
};

export default PurchaseOrdersPage;