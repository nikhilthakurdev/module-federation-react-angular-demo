/**
 * LOGIN PAGE
 * ==========
 * Loads the Angular Auth MFE via Module Federation.
 * Handles authentication flow with the Shell.
 */
import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';

// TypeScript declaration for the remote Angular MFE
declare const mfeAuth: {
  mount: (element: HTMLElement) => void;
};

const LoginPage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect if already authenticated
    if (isAuthenticated) {
      navigate('/dashboard');
      return;
    }

    // Load the Angular Auth MFE
    const loadAuthMFE = async () => {
      try {
        // Step 1: Dynamic import (Module Federation)
        const { mount } = await import('mfeAuth/LoginComponent');
        
        if (containerRef.current) {
          // Step 2: Mount Angular component into React DOM
          mount(containerRef.current);
          
          // Listen for successful login from Angular MFE
          // Step 3: Listen for cross-framework event
          window.addEventListener('mfe:login:success', handleLogin as EventListener);
        }
      } catch (error) {
        console.error('Failed to load Auth MFE:', error);
        containerRef.current!.innerHTML = `
          <div class="error-container">
            <h2>⚠️ Failed to Load Authentication</h2>
            <p>Make sure the Auth MFE is running on port 3001</p>
            <code>npm start --workspace=@mfe-demo/mfe-auth</code>
          </div>
        `;
      }
    };

    loadAuthMFE();

    return () => {
      window.removeEventListener('mfe:login:success', handleLogin as EventListener);
    };
  }, [isAuthenticated, navigate]);

  const handleLogin = (event: CustomEvent) => {
    const { username } = event.detail;
    login(username);
    navigate('/dashboard');
  };

  return (
    <div className="login-page">
      {/* Angular component will be mounted here */}
      <div ref={containerRef} id="auth-mfe-container"></div>
      
      {/* Temporary manual login for demo purposes */}
      <div className="temp-login-helper">
        <button
          className="temp-login-btn"
          onClick={() => {
            login('admin');
            navigate('/dashboard');
          }}
        >
          Quick Login (Skip MFE)
        </button>
      </div>
    </div>
  );
};

export default LoginPage;
