import { useState, useEffect } from 'react';
import axios from 'axios';
import ProductionPlanList from '../components/productionPlans/ProductionPlanList';
import ProductionPlanForm from '../components/productionPlans/ProductionPlanForm';
import SequenceModal from '../components/productionPlans/SequenceModal';
import productionPlanService from '../services/productionPlanService';
import { useToast } from '../components/Toast';
import '../components/productionPlans/ProductionPlans.css';

const ProductionPlansPage = () => {
  const [productionPlans, setProductionPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editProductionPlan, setEditProductionPlan] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { showToast, ToastContainer } = useToast();
  const [showSequenceModal, setShowSequenceModal] = useState(false);

  const fetchProductionPlans = async (search = '') => {
    try {
      setLoading(true);
      const response = await axios.get(`http://69.62.80.180:5001/api/productionplan${search ? `?search=${search}` : ''}`);
      setProductionPlans(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch production plans');
      console.error('Error fetching production plans:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductionPlans();
  }, []);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    fetchProductionPlans(e.target.value);
  };

  const handleGeneratePlans = async () => {
    try {
      setGenerating(true);
      const response = await axios.post('http://69.62.80.180:5001/api/productionplan/generate');
      setProductionPlans(response.data);
      showToast('Production plans generated successfully', 'success');
    } catch (err) {
      showToast('Failed to generate production plans', 'error');
      console.error('Error generating production plans:', err);
    } finally {
      setGenerating(false);
    }
  };

  const handleEditPlan = (plan) => {
    setEditProductionPlan(plan);
    setShowForm(true);
  };

  const handleFormSubmit = async (planData) => {
    try {
      // Make sure we don't send any validation errors
      console.log('Submitting plan data:', planData);
      await axios.put(`http://69.62.80.180:5001/api/productionplan/${planData.id}`, planData);
      showToast('Production plan updated successfully', 'success');
      setShowForm(false);
      fetchProductionPlans(searchTerm);
    } catch (err) {
      const errorMessage = err.response?.data || 'Failed to update production plan';
      showToast(`Error: ${errorMessage}`, 'error');
      console.error('Error updating production plan:', err);
    }
  };
  
  const handleSetSequence = async (planIds) => {
    try {
      await productionPlanService.setProductionPlanSequence(planIds);
      showToast('Production plan sequence updated successfully', 'success');
      fetchProductionPlans(searchTerm);
    } catch (err) {
      showToast('Failed to update production plan sequence', 'error');
      console.error('Error setting production plan sequence:', err);
    }
  };

  // Using Toast component for notifications

  return (
    <div className="production-plans-page">
      <div className="production-plans-header">
        <h2>Production Plans</h2>
        <div className="header-buttons">
          <button 
            className="sequence-plans-btn" 
            onClick={() => setShowSequenceModal(true)}
            disabled={productionPlans.length === 0}
          >
            Set Sequence
          </button>
          <button 
            className="generate-plans-btn" 
            onClick={handleGeneratePlans}
            disabled={generating}
          >
            {generating ? 'Generating...' : 'Show Plans'}
          </button>
        </div>
      </div>

      <div className="search-container">
        <input
          type="text"
          placeholder="Search by Part ID, PO Number, or Plan Date..."
          value={searchTerm}
          onChange={handleSearch}
          className="search-input"
        />
      </div>

      {loading ? (
        <div className="loading">Loading production plans...</div>
      ) : error ? (
        <div className="error">{error}</div>
      ) : (
        <ProductionPlanList
          productionPlans={productionPlans}
          onEdit={handleEditPlan}
          onOpenSequenceModal={() => setShowSequenceModal(true)}
        />
      )}

      {showForm && (
        <ProductionPlanForm
          productionPlan={editProductionPlan}
          onSubmit={handleFormSubmit}
          onCancel={() => setShowForm(false)}
        />
      )}

      <ToastContainer />
      
      {showSequenceModal && (
        <SequenceModal
          isOpen={showSequenceModal}
          onClose={() => setShowSequenceModal(false)}
          plans={productionPlans}
          onSaveSequence={handleSetSequence}
        />
      )}
    </div>
  );
};

export default ProductionPlansPage;