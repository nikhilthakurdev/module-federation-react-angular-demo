/**
 * DASHBOARD PAGE
 * ==============
 * Loads the React Dashboard MFE via Module Federation.
 * Displays the main dashboard after authentication.
 */
import React, { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import './DashboardPage.css';

// TypeScript declaration for the remote React MFE
declare const mfeDashboard: {
  default: React.ComponentType;
};

const DashboardPage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const [DashboardComponent, setDashboardComponent] = React.useState<React.ComponentType | null>(null);
  const [loadError, setLoadError] = React.useState<string | null>(null);

  useEffect(() => {
    const loadDashboardMFE = async () => {
      try {
        // Step 1: Dynamic import (Module Federation)        
        const module = await import('mfeDashboard/DashboardWidget');
        
        // Step 2: Store component in state
        setDashboardComponent(() => module.default);

      } catch (error) {
        console.error('Failed to load Dashboard MFE:', error);
        setLoadError('Failed to load Dashboard. Make sure the Dashboard MFE is running on port 3002');
      }
    };

    loadDashboardMFE();
  }, []);

  if (loadError) {
    return (
      <div className="dashboard-page">
        <div className="error-container">
          <h2>⚠️ Dashboard Not Available</h2>
          <p>{loadError}</p>
          <code>npm run dev --workspace=@mfe-demo/mfe-dashboard</code>
          <div className="fallback-dashboard">
            <h3>Fallback Dashboard</h3>
            <p>Welcome back, <strong>{user?.username}</strong>!</p>
            <div className="placeholder-widgets">
              <div className="placeholder-widget">
                <div className="widget-icon">📊</div>
                <h4>Analytics</h4>
                <p>View your statistics</p>
              </div>
              <div className="placeholder-widget">
                <div className="widget-icon">👥</div>
                <h4>Users</h4>
                <p>Manage users</p>
              </div>
              <div className="placeholder-widget">
                <div className="widget-icon">⚙️</div>
                <h4>Settings</h4>
                <p>Configure your app</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Welcome back, <strong>{user?.username}</strong>!</p>
      </div>

      <div className="dashboard-content" ref={containerRef}>
        {DashboardComponent ? (
            // Step 3: Render it like any React component
          <DashboardComponent />
        ) : (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading Dashboard MFE...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
