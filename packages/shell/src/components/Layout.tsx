/**
 * LAYOUT COMPONENT
 * ================
 * Main layout wrapper with header, navigation, and content area.
 * Used for all authenticated pages.
 */
import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout-container">
      <header className="layout-header">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </div>
            <div>
              <h1 className="logo-text">Module Federation Demo</h1>
              <p className="logo-subtitle">Shell Application</p>
            </div>
          </div>
          
          <div className="header-right">
            <div className="user-info">
              <span className="user-avatar">{user?.username.charAt(0).toUpperCase()}</span>
              <div className="user-details">
                <span className="user-name">{user?.username}</span>
                <span className="user-role">Administrator</span>
              </div>
            </div>
            <button className="logout-btn" onClick={handleLogout}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="layout-main">
        <Outlet />
      </main>

      <footer className="layout-footer">
        <p>Built with React + Angular + Module Federation</p>
        <div className="footer-badges">
          <span className="badge">Shell (React)</span>
          <span className="badge">Auth MFE (Angular)</span>
          <span className="badge">Dashboard MFE (React)</span>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
