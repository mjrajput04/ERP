import { useState, useEffect } from 'react';
import ProductionPlan from './ProductionPlan';
import './Dashboard.css';

function Dashboard({ username, onLogout }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [activePage, setActivePage] = useState('home');
  const [dashboardStats, setDashboardStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockMaterials, setLowStockMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activePage === 'home') {
      fetchDashboardData();
    }
  }, [activePage]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, ordersRes, materialsRes] = await Promise.all([
        fetch('/api/dashboard/stats'),
        fetch('/api/dashboard/recent-orders'),
        fetch('/api/dashboard/low-stock-materials')
      ]);

      if (statsRes.ok) {
        const stats = await statsRes.json();
        setDashboardStats(stats);
      }

      if (ordersRes.ok) {
        const orders = await ordersRes.json();
        setRecentOrders(orders);
      }

      if (materialsRes.ok) {
        const materials = await materialsRes.json();
        setLowStockMaterials(materials);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderDashboardHome = () => {
    if (loading) {
      return (
        <div className="dashboard-home">
          <div className="loading">Loading dashboard data...</div>
        </div>
      );
    }

    return (
      <div className="dashboard-home">
        <div className="dashboard-header">
          <h2>Dashboard Overview</h2>
          <p>Welcome back, {username}!</p>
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

  const renderPage = () => {
    switch (activePage) {
      case 'production':
        return <ProductionPlan />;
      case 'home':
      default:
        return renderDashboardHome();
    }
  };

  return (
    <div className="dashboard">
      <header className="header">
        <div className="header-left">
          <h1>Vatsal Casting</h1>
        </div>
        <div className="header-right">
          <div className="user-menu">
            <button 
              className="username-btn"
              onClick={() => setShowDropdown(!showDropdown)}
            >
              {username}
            </button>
            {showDropdown && (
              <div className="dropdown">
                <button onClick={onLogout}>Logout</button>
              </div>
            )}
          </div>
        </div>
      </header>
      <div className="dashboard-container">
        <nav className="sidebar">
          <ul>
            <li>
              <button 
                className={activePage === 'home' ? 'active' : ''}
                onClick={() => setActivePage('home')}
              >
                Dashboard
              </button>
            </li>
            <li>
              <button 
                className={activePage === 'production' ? 'active' : ''}
                onClick={() => setActivePage('production')}
              >
                Production Plan
              </button>
            </li>
          </ul>
        </nav>
        <main className="main-content">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

export default Dashboard;