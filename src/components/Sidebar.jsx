import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Package, ShoppingCart, Calendar,
  Store, Building2, Factory, Flame, Hammer, Droplets,
  Zap, Wind, Scissors, XCircle, ChevronDown, ChevronRight, Menu, X,
  Truck, Settings
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const location = useLocation();
  const [userRoles, setUserRoles] = useState([]);

  useEffect(() => {
    const fetchUserRoles = async () => {
      const currentUser = localStorage.getItem('user');
      if (currentUser) {
        try {
          const response = await fetch('http://69.62.80.180:5001/api/manageusers');
          if (response.ok) {
            const users = await response.json();
            const user = users.find(u => u.username === currentUser);
            if (user && user.roles) {
              setUserRoles(JSON.parse(user.roles));
            } else {
              setUserRoles(['Admin']);
            }
          }
        } catch (error) {
          setUserRoles(['Admin']);
        }
      }
    };
    fetchUserRoles();
  }, []);

  const hasRole = (role) => {
    return userRoles.includes('Admin') || userRoles.includes(role);
  };

  const shouldShowCategory = (category) => {
    if (userRoles.includes('Admin')) return true;
    
    switch (category) {
      case 'sales':
        return userRoles.includes('Sales & Orders');
      case 'inventory':
        return userRoles.includes('Inventory');
      case 'process':
        return userRoles.some(role => [
          'Core Shop', 'Melting Operator', 'Moulding Operator', 
          'Pouring Operator', 'Knockout', 'Shot Blasting', 
          'Fettling', 'Rejection', 'Sand Plant'
        ].includes(role));
      case 'logistics':
        return userRoles.includes('Dispatch');
      case 'administration':
        return userRoles.includes('Admin');
      default:
        return false;
    }
  };

  const shouldShowModule = (moduleName) => {
    if (userRoles.includes('Admin')) return true;
    
    const roleModuleMap = {
      'Core Shop': ['Core Shop'],
      'Melting Operator': ['Melting'],
      'Moulding Operator': ['Moulding'],
      'Pouring Operator': ['Pouring'],
      'Knockout': ['Knockout'],
      'Shot Blasting': ['Shot Blasting'],
      'Fettling': ['Felting'],
      'Rejection': ['Rejection'],
      'Sand Plant': ['Sand Plant'],
      'Dispatch': ['Dispatch']
    };
    
    for (const [role, modules] of Object.entries(roleModuleMap)) {
      if (userRoles.includes(role) && modules.includes(moduleName)) {
        return true;
      }
    }
    
    return false;
  };
  const [expandedCategories, setExpandedCategories] = useState({
    sales: false,
    inventory: false,
    process: false,
    logistics: false,
    administration: false
  });

  const handleNavClick = () => {
    if (window.innerWidth <= 768) {
      toggleSidebar();
    }
  };

  const toggleCategory = (category) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  const isActive = (path) => location.pathname === path;

  const menuItems = {
    sales: [
      { name: 'Customers', path: '/customers', icon: Users },
      { name: 'Products', path: '/products', icon: Package },
      { name: 'Purchase Order', path: '/purchase-order', icon: ShoppingCart },
      { name: 'Production Plan', path: '/production-plan', icon: Calendar }
    ],
    inventory: [
      { name: 'Store', path: '/store', icon: Store },
      { name: 'Inventory Management', path: '/inventory-management', icon: Package },
      { name: 'Metal Material Set', path: '/metal-material-set', icon: Settings },
      { name: 'Sand Material Set', path: '/sand-material-set', icon: Settings }
    ],
    process: [
      { name: 'Core Shop', path: '/core-shop', icon: Building2 },
      { name: 'Melting', path: '/melting', icon: Flame },
      { name: 'Moulding', path: '/moulding', icon: Hammer },
      { name: 'Pouring', path: '/pouring', icon: Droplets },
      { name: 'Knockout', path: '/knockout', icon: Zap },
      { name: 'Shot Blasting', path: '/shot-blasting', icon: Wind },
      { name: 'Felting', path: '/felting', icon: Scissors },
      { name: 'Rejection', path: '/rejection', icon: XCircle },
      { name: 'Sand Plant', path: '/sand-plant', icon: Factory }

    ],
    logistics: [
      { name: 'Dispatch', path: '/logistics/dispatch', icon: Truck }
    ],
    administration: [
      { name: 'Manage User', path: '/manage-user', icon: Users }
    ]
  };

  return (
    <>
      <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <button className="sidebar-toggle" onClick={toggleSidebar}>
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          <Link 
            to="/dashboard" 
            className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}
            onClick={handleNavClick}
          >
            <LayoutDashboard size={20} />
            {isOpen && <span>Dashboard</span>}
          </Link>

          {shouldShowCategory('sales') && (
            <div className="nav-category">
              <button 
                className="category-header"
                onClick={() => toggleCategory('sales')}
              >
                <div className="category-title">
                  <div className="category-indicator sales"></div>
                  {isOpen && <span>Sales & Orders</span>}
                </div>
                {isOpen && (
                  expandedCategories.sales ? <ChevronDown size={16} /> : <ChevronRight size={16} />
                )}
              </button>
              {(expandedCategories.sales || !isOpen) && (
                <div className={`category-items ${!isOpen ? 'collapsed' : ''}`}>
                  {menuItems.sales.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`nav-item sub-item ${isActive(item.path) ? 'active' : ''}`}
                      onClick={handleNavClick}
                    >
                      <item.icon size={18} />
                      {isOpen && <span>{item.name}</span>}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {shouldShowCategory('inventory') && (
            <div className="nav-category">
              <button 
                className="category-header"
                onClick={() => toggleCategory('inventory')}
              >
                <div className="category-title">
                  <div className="category-indicator inventory"></div>
                  {isOpen && <span>Inventory</span>}
                </div>
                {isOpen && (
                  expandedCategories.inventory ? <ChevronDown size={16} /> : <ChevronRight size={16} />
                )}
              </button>
              {(expandedCategories.inventory || !isOpen) && (
                <div className={`category-items ${!isOpen ? 'collapsed' : ''}`}>
                  {menuItems.inventory.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`nav-item sub-item ${isActive(item.path) ? 'active' : ''}`}
                      onClick={handleNavClick}
                    >
                      <item.icon size={18} />
                      {isOpen && <span>{item.name}</span>}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {shouldShowCategory('process') && (
            <div className="nav-category">
              <button 
                className="category-header"
                onClick={() => toggleCategory('process')}
              >
                <div className="category-title">
                  <div className="category-indicator process"></div>
                  {isOpen && <span>Process</span>}
                </div>
                {isOpen && (
                  expandedCategories.process ? <ChevronDown size={16} /> : <ChevronRight size={16} />
                )}
              </button>
              {(expandedCategories.process || !isOpen) && (
                <div className={`category-items ${!isOpen ? 'collapsed' : ''}`}>
                  {menuItems.process.filter(item => shouldShowModule(item.name)).map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`nav-item sub-item ${isActive(item.path) ? 'active' : ''}`}
                      onClick={handleNavClick}
                    >
                      <item.icon size={18} />
                      {isOpen && <span>{item.name}</span>}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {shouldShowCategory('logistics') && (
            <div className="nav-category">
              <button 
                className="category-header"
                onClick={() => toggleCategory('logistics')}
              >
                <div className="category-title">
                  <div className="category-indicator logistics"></div>
                  {isOpen && <span>Logistics</span>}
                </div>
                {isOpen && (
                  expandedCategories.logistics ? <ChevronDown size={16} /> : <ChevronRight size={16} />
                )}
              </button>
              {(expandedCategories.logistics || !isOpen) && (
                <div className={`category-items ${!isOpen ? 'collapsed' : ''}`}>
                  {menuItems.logistics.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`nav-item sub-item ${isActive(item.path) ? 'active' : ''}`}
                      onClick={handleNavClick}
                    >
                      <item.icon size={18} />
                      {isOpen && <span>{item.name}</span>}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {shouldShowCategory('administration') && (
            <div className="nav-category">
              <button 
                className="category-header"
                onClick={() => toggleCategory('administration')}
              >
                <div className="category-title">
                  <div className="category-indicator administration"></div>
                  {isOpen && <span>Administration</span>}
                </div>
                {isOpen && (
                  expandedCategories.administration ? <ChevronDown size={16} /> : <ChevronRight size={16} />
                )}
              </button>
              {(expandedCategories.administration || !isOpen) && (
                <div className={`category-items ${!isOpen ? 'collapsed' : ''}`}>
                  {menuItems.administration.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`nav-item sub-item ${isActive(item.path) ? 'active' : ''}`}
                      onClick={handleNavClick}
                    >
                      <item.icon size={18} />
                      {isOpen && <span>{item.name}</span>}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </nav>
      </div>
      <div className={`sidebar-overlay ${isOpen ? 'show' : ''}`} onClick={toggleSidebar}></div>
    </>
  );
};

export default Sidebar;