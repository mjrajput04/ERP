import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import ThemeToggle from './ThemeToggle';
import './Layout.css';

const Layout = ({ username, onLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [showDropdown, setShowDropdown] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="layout">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
      
      <div className={`main-layout ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <header className="layout-header">
          <div className="header-left">
            <button className="mobile-menu-btn" onClick={toggleSidebar}>
              ☰
            </button>
            <h1>Vatsal Casting</h1>
          </div>
          <div className="header-right">
            <ThemeToggle />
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
        
        <main className="layout-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;