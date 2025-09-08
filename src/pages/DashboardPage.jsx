import { useState, useEffect } from 'react';
import dashboardService from '../services/dashboardService';
import './DashboardPage.css';

const DashboardPage = () => {
  const [dashboardStats, setDashboardStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockMaterials, setLowStockMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [stats, orders, materials] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getRecentOrders(),
        dashboardService.getLowStockMaterials()
      ]);

      setDashboardStats(stats);
      setRecentOrders(orders);
      setLowStockMaterials(materials);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading">Loading dashboard data...</div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Dashboard</h2>
        <p>Welcome to Vatsal Casting Dashboard</p>
      </div>

      {dashboardStats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-content">
              <h3>{dashboardStats.totalProducts}</h3>
              <p>Total Products</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div className="stat-content">
              <h3>{dashboardStats.totalOrders}</h3>
              <p>Total Orders</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <h3>{dashboardStats.totalCustomers}</h3>
              <p>Total Customers</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👤</div>
            <div className="stat-content">
              <h3>{dashboardStats.totalUsers}</h3>
              <p>System Users</p>
            </div>
          </div>
        </div>
      )}

      <div className="dashboard-content">
        <div className="dashboard-section">
          <h3>Material Status</h3>
          {dashboardStats && (
            <div className="material-status">
              <div className="material-stat">
                <span className="material-label">Total Materials:</span>
                <span className="material-value">{dashboardStats.materialStatus.total}</span>
              </div>
              <div className="material-stat">
                <span className="material-label">In Stock:</span>
                <span className="material-value in-stock">{dashboardStats.materialStatus.inStock}</span>
              </div>
              <div className="material-stat">
                <span className="material-label">Low Stock:</span>
                <span className="material-value low-stock">{dashboardStats.materialStatus.lowStock}</span>
              </div>
              <div className="material-stat">
                <span className="material-label">Out of Stock:</span>
                <span className="material-value out-stock">{dashboardStats.materialStatus.outOfStock}</span>
              </div>
            </div>
          )}
        </div>

        <div className="dashboard-section">
          <h3>Recent Orders</h3>
          <div className="recent-orders">
            {recentOrders.length > 0 ? (
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>PO Number</th>
                    <th>Customer</th>
                    <th>Delivery Date</th>
                    <th>Items</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map(order => (
                    <tr key={order.id}>
                      <td>{order.poNumber}</td>
                      <td>{order.customerName}</td>
                      <td>{new Date(order.deliveryDate).toLocaleDateString()}</td>
                      <td>{order.itemCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No recent orders found</p>
            )}
          </div>
        </div>

        <div className="dashboard-section">
          <h3>Low Stock Alert</h3>
          <div className="low-stock-materials">
            {lowStockMaterials.length > 0 ? (
              <table className="materials-table">
                <thead>
                  <tr>
                    <th>Material</th>
                    <th>Stock</th>
                    <th>Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockMaterials.map(material => (
                    <tr key={material.id}>
                      <td>{material.name}</td>
                      <td className={material.stock === 0 ? 'out-stock' : 'low-stock'}>
                        {material.stock}
                      </td>
                      <td>{material.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>All materials are well stocked</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;