import { Edit } from 'lucide-react';
import { format } from 'date-fns';

const ProductionPlanList = ({ productionPlans, onEdit, onOpenSequenceModal }) => {
  if (productionPlans.length === 0) {
    return <div className="no-production-plans">No production plans found</div>;
  }

  // Calculate total scheduled quantity for each plan
  const calculateTotalScheduledQty = (schedules) => {
    return schedules.reduce((total, schedule) => total + schedule.scheduledQty, 0);
  };



  return (
    <div className="plan-list-container">
      <table className="plan-table">
        <thead>
          <tr>
            <th>Seq #</th>
            <th>Part ID</th>
            <th>Part Name</th>
            <th>PO Number</th>
            <th>QTY</th>
            <th>Plan Date</th>
            <th>Production Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {productionPlans.map((plan) => (
            <tr key={plan.id}>
              <td>{plan.sequenceNumber || '-'}</td>
              <td>{plan.partId}</td>
              <td>{plan.partName}</td>
              <td>{plan.poNumber}</td>
              <td>{plan.totalQty}</td>
              <td>{format(new Date(plan.planDate), 'dd/MM/yyyy')}</td>
              <td>
                {plan.schedules && plan.schedules.length > 0 ? (
                  plan.schedules.map((schedule, idx) => {
                    // Check if date is valid (not null, not empty string, and not min value)
                    const dateValue = new Date(schedule.productionDate);
                    const isValidDate = schedule.productionDate && 
                                       dateValue.getFullYear() > 1;
                    
                    return isValidDate ? (
                      <div key={idx} className="schedule-row">
                        <span className="schedule-date">{format(dateValue, 'dd/MM/yyyy')}</span>
                        <span className="schedule-qty">({schedule.scheduledQty})</span>
                      </div>
                    ) : (
                      <div key={idx} className="schedule-row">
                        <span className="schedule-qty">({schedule.scheduledQty})</span>
                      </div>
                    );
                  })
                ) : (
                  'Not scheduled'
                )}
              </td>
              <td className="action-buttons">
                <button 
                  className="edit-btn" 
                  onClick={() => onEdit(plan)}
                  aria-label="Edit production plan"
                >
                  <Edit size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProductionPlanList;