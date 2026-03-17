import React from 'react';
import { DashboardWidget } from './components/DashboardWidget';
import './App.css';

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>📊 Dashboard MFE - Standalone Mode</h1>
        <p>This is the Dashboard Micro Frontend running independently</p>
      </header>
      
      {/* When consumed by Shell, only the DashboardWidget is used */}
      <DashboardWidget username="Module Federation User" />
    </div>
  );
}

export default App;