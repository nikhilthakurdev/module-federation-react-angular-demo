/**
 * BOOTSTRAP FILE - Actual React Mounting
 * =======================================
 * This file contains the REAL app initialization code.
 * It's dynamically imported by index.tsx AFTER Module Federation
 * has finished negotiating shared dependencies.
 * 
 * Your original index.tsx code lives here now!
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Get the element with getElementById
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Failed to find the root element');
}

// Create the root with createRoot
const root = ReactDOM.createRoot(rootElement);

// Render the app with root.render and StrictMode
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
