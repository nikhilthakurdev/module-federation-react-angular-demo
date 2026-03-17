import React from 'react';
import './DashboardWidget.css';

// Props interface - username is optional (notice the ?)
interface DashboardWidgetProps {
  username?: string;
}

// IMPORTANT: Export the component so Module Federation can expose it
export const DashboardWidget: React.FC<DashboardWidgetProps> = ({ username }) => {
  // Mock data - in real app, this would come from an API
  const stats = [
    { label: 'Total Users', value: '1,234', icon: '👥' },
    { label: 'Revenue', value: '$45,678', icon: '💰' },
    { label: 'Orders', value: '89', icon: '📦' },
    { label: 'Active Sessions', value: '23', icon: '🟢' },
  ];

  return (
    <div className="dashboard-widget">
      {/* Welcome message - if no username, show generic greeting */}
      <h2 className="welcome-message">
        {username ? `Welcome, ${username}!` : 'Welcome to Dashboard!'}
      </h2>

      {/* Stats grid - each stat in its own card */}
      <div className="stats-grid">
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card">
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-info">
              <h3 className="stat-value">{stat.value}</h3>
              <p className="stat-label">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Default export for Module Federation
export default DashboardWidget;