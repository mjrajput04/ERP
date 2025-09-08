import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import Login from './Login';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardPage from './pages/DashboardPage';
import CustomersPage from './pages/CustomersPage';
import ProductsPage from './pages/ProductsPage';
import PurchaseOrdersPage from './pages/PurchaseOrdersPage';
import ProductionPlansPage from './pages/ProductionPlansPage';
import StoreManagementPage from './pages/StoreManagementPage';
import CoreShopPage from './pages/CoreShopPage';
import SandPlantPage from './pages/SandPlantPage';
import MeltingPage from './pages/MeltingPage';
import MouldingPage from './pages/MouldingPage';
import PouringPage from './pages/PouringPage';
import GenericPage from './pages/GenericPage';
import KnockoutPage from './pages/KnockoutPage';
import ShotBlastingPage from './pages/ShotBlastingPage';
import FeltingPage from './pages/FeltingPage';
import RejectionPage from './pages/RejectionPage';
import DispatchPage from './pages/DispatchPage';
import MetalMaterialSetPage from './pages/MetalMaterialSetPage';
import SandMaterialSetPage from './pages/SandMaterialSetPage';
import InventoryManagementPage from './pages/InventoryManagementPage';
import ManageUserPage from './pages/ManageUserPage';
import './App.css';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(savedUser);
    }
  }, []);

  const handleLogin = (username) => {
    setUser(username);
    localStorage.setItem('user', username);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <ThemeProvider>
      {!user ? (
        <Login onLogin={handleLogin} />
      ) : (
        <Router>
          <Routes>
            <Route path="/" element={<Layout username={user} onLogout={handleLogout} />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="customers" element={<ProtectedRoute requiredRoles={['Sales & Orders']}><CustomersPage /></ProtectedRoute>} />
              <Route path="products" element={<ProtectedRoute requiredRoles={['Sales & Orders']}><ProductsPage /></ProtectedRoute>} />
              <Route path="purchase-order" element={<ProtectedRoute requiredRoles={['Sales & Orders']}><PurchaseOrdersPage /></ProtectedRoute>} />
              <Route path="production-plan" element={<ProtectedRoute requiredRoles={['Sales & Orders']}><ProductionPlansPage /></ProtectedRoute>} />
              <Route path="store" element={<ProtectedRoute requiredRoles={['Inventory']}><StoreManagementPage /></ProtectedRoute>} />
              <Route path="inventory-management" element={<ProtectedRoute requiredRoles={['Inventory']}><InventoryManagementPage /></ProtectedRoute>} />
              <Route path="metal-material-set" element={<ProtectedRoute requiredRoles={['Inventory']}><MetalMaterialSetPage /></ProtectedRoute>} />
              <Route path="sand-material-set" element={<ProtectedRoute requiredRoles={['Inventory']}><SandMaterialSetPage /></ProtectedRoute>} />
              <Route path="core-shop" element={<ProtectedRoute requiredRoles={['Core Shop']}><CoreShopPage /></ProtectedRoute>} />
              <Route path="melting" element={<ProtectedRoute requiredRoles={['Melting Operator']}><MeltingPage /></ProtectedRoute>} />
              <Route path="moulding" element={<ProtectedRoute requiredRoles={['Moulding Operator']}><MouldingPage /></ProtectedRoute>} />
              <Route path="pouring" element={<ProtectedRoute requiredRoles={['Pouring Operator']}><PouringPage /></ProtectedRoute>} />
              <Route path="knockout" element={<ProtectedRoute requiredRoles={['Knockout']}><KnockoutPage /></ProtectedRoute>} />
              <Route path="shot-blasting" element={<ProtectedRoute requiredRoles={['Shot Blasting']}><ShotBlastingPage /></ProtectedRoute>} />
              <Route path="felting" element={<ProtectedRoute requiredRoles={['Fettling']}><FeltingPage /></ProtectedRoute>} />
              <Route path="rejection" element={<ProtectedRoute requiredRoles={['Rejection']}><RejectionPage /></ProtectedRoute>} />
              <Route path="sand-plant" element={<ProtectedRoute requiredRoles={['Sand Plant']}><SandPlantPage /></ProtectedRoute>} />
              <Route path="logistics/dispatch/*" element={<ProtectedRoute requiredRoles={['Dispatch']}><DispatchPage /></ProtectedRoute>} />
              <Route path="manage-user" element={<ProtectedRoute requiredRoles={['Admin']}><ManageUserPage /></ProtectedRoute>} />
            </Route>
          </Routes>
        </Router>
      )}
    </ThemeProvider>
  );
}

export default App;
