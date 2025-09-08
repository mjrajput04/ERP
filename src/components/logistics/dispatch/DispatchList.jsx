import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import dispatchService from '../../../services/dispatchService';
import './Dispatch.css';

const DispatchList = () => {
  const navigate = useNavigate();
  const [dispatches, setDispatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewDispatch, setViewDispatch] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [dispatchToDelete, setDispatchToDelete] = useState(null);
  
  // Filters
  const [filters, setFilters] = useState({
    fromDate: '',
    toDate: '',
    poNumber: ''
  });

  // Load dispatches on component mount and when filters change
  useEffect(() => {
    fetchDispatches();
  }, []);

  const fetchDispatches = async () => {
    try {
      setLoading(true);
      
      const filterParams = {};
      if (filters.fromDate) filterParams.fromDate = new Date(filters.fromDate);
      if (filters.toDate) filterParams.toDate = new Date(filters.toDate);
      if (filters.poNumber) filterParams.poNumber = filters.poNumber;
      
      const data = await dispatchService.getDispatches(filterParams);
      setDispatches(data);
      setLoading(false);
    } catch (error) {
      setError('Failed to load dispatches');
      setLoading(false);
      console.error(error);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleApplyFilters = () => {
    fetchDispatches();
  };

  const handleClearFilters = () => {
    setFilters({
      fromDate: '',
      toDate: '',
      poNumber: ''
    });
    // Fetch without filters
    fetchDispatches();
  };

  const handleView = async (id) => {
    try {
      const dispatch = await dispatchService.getDispatch(id);
      setViewDispatch(dispatch);
      setShowViewModal(true);
    } catch (error) {
      setError('Failed to load dispatch details');
      console.error(error);
    }
  };

  const handleEdit = (id) => {
    navigate(`/logistics/dispatch/edit/${id}`);
  };

  const handleDelete = (dispatch) => {
    setDispatchToDelete(dispatch);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await dispatchService.deleteDispatch(dispatchToDelete.id);
      setShowDeleteModal(false);
      setDispatchToDelete(null);
      // Refresh the list
      fetchDispatches();
    } catch (error) {
      setError('Failed to delete dispatch');
      console.error(error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  return (
    <div className="dispatch-container">
      <div className="dispatch-header">
        <h2>Dispatch Records</h2>
        <button
          className="dispatch-submit-btn"
          onClick={() => navigate('/logistics/dispatch/create')}
        >
          Create New Dispatch
        </button>
      </div>
      
      <div className="dispatch-filters">
        <div className="dispatch-filter-group">
          <label htmlFor="fromDate">From Date</label>
          <input
            type="date"
            id="fromDate"
            name="fromDate"
            value={filters.fromDate}
            onChange={handleFilterChange}
          />
        </div>
        
        <div className="dispatch-filter-group">
          <label htmlFor="toDate">To Date</label>
          <input
            type="date"
            id="toDate"
            name="toDate"
            value={filters.toDate}
            onChange={handleFilterChange}
          />
        </div>
        
        <div className="dispatch-filter-group">
          <label htmlFor="poNumber">PO Number</label>
          <input
            type="text"
            id="poNumber"
            name="poNumber"
            value={filters.poNumber}
            onChange={handleFilterChange}
            placeholder="Enter PO Number"
          />
        </div>
        
        <button
          className="dispatch-filter-btn"
          onClick={handleApplyFilters}
        >
          Apply Filters
        </button>
        
        <button
          className="dispatch-clear-btn"
          onClick={handleClearFilters}
        >
          Clear Filters
        </button>
      </div>
      
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="dispatch-error">{error}</div>
      ) : dispatches.length === 0 ? (
        <div>No dispatch records found.</div>
      ) : (
        <table className="dispatch-list-table">
          <thead>
            <tr>
              <th>Dispatch ID</th>
              <th>PO Number</th>
              <th>Customer</th>
              <th>Dispatch Date</th>
              <th>Number of Parts</th>
              <th>Transport Details</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {dispatches.map((dispatch) => (
              <tr key={dispatch.id}>
                <td>{dispatch.id}</td>
                <td>{dispatch.poNumber}</td>
                <td>{dispatch.customerName}</td>
                <td>{formatDate(dispatch.dispatchDate)}</td>
                <td>{dispatch.items.length}</td>
                <td>{dispatch.transportDetails}</td>
                <td>
                  <button
                    className="dispatch-action-btn dispatch-view-btn"
                    onClick={() => handleView(dispatch.id)}
                  >
                    View
                  </button>
                  <button
                    className="dispatch-action-btn dispatch-edit-btn"
                    onClick={() => handleEdit(dispatch.id)}
                  >
                    Edit
                  </button>
                  <button
                    className="dispatch-action-btn dispatch-delete-btn"
                    onClick={() => handleDelete(dispatch)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      
      {/* View Modal */}
      {showViewModal && viewDispatch && (
        <div className="dispatch-modal">
          <div className="dispatch-modal-content">
            <div className="dispatch-modal-header">
              <h3>Dispatch Details</h3>
              <button
                className="dispatch-modal-close"
                onClick={() => setShowViewModal(false)}
              >
                &times;
              </button>
            </div>
            <div className="dispatch-modal-body">
              <p><strong>Dispatch ID:</strong> {viewDispatch.id}</p>
              <p><strong>PO Number:</strong> {viewDispatch.poNumber}</p>
              <p><strong>Customer:</strong> {viewDispatch.customerName}</p>
              <p><strong>Dispatch Date:</strong> {formatDate(viewDispatch.dispatchDate)}</p>
              <p><strong>Transport Details:</strong> {viewDispatch.transportDetails}</p>
              {viewDispatch.note && <p><strong>Note:</strong> {viewDispatch.note}</p>}
              
              <h4>Parts</h4>
              <table className="dispatch-items-table">
                <thead>
                  <tr>
                    <th>Part ID</th>
                    <th>Part Name</th>
                    <th>Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {viewDispatch.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.partId}</td>
                      <td>{item.partName}</td>
                      <td>{item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="dispatch-modal-footer">
              <button
                className="dispatch-action-btn dispatch-edit-btn"
                onClick={() => {
                  setShowViewModal(false);
                  handleEdit(viewDispatch.id);
                }}
              >
                Edit
              </button>
              <button
                className="dispatch-action-btn dispatch-view-btn"
                onClick={() => setShowViewModal(false)}
                style={{ marginLeft: '10px' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Delete Confirmation Modal */}
      {showDeleteModal && dispatchToDelete && (
        <div className="dispatch-modal">
          <div className="dispatch-modal-content">
            <div className="dispatch-modal-header">
              <h3>Confirm Delete</h3>
              <button
                className="dispatch-modal-close"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDispatchToDelete(null);
                }}
              >
                &times;
              </button>
            </div>
            <div className="dispatch-modal-body">
              <p>Are you sure you want to delete dispatch #{dispatchToDelete.id} for PO {dispatchToDelete.poNumber}?</p>
              <p>This action cannot be undone.</p>
            </div>
            <div className="dispatch-modal-footer">
              <button
                className="dispatch-action-btn dispatch-delete-btn"
                onClick={confirmDelete}
              >
                Delete
              </button>
              <button
                className="dispatch-action-btn dispatch-view-btn"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDispatchToDelete(null);
                }}
                style={{ marginLeft: '10px' }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DispatchList;