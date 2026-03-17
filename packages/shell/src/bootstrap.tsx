/**
 * BOOTSTRAP - React Application Initialization
 * ============================================
 * This file is dynamically imported from index.tsx
 * to create an async boundary for Module Federation.
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/global.css';

const rootElement = document.getElementById('root');

if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
} else {
  console.error('Root element not found!');
}
