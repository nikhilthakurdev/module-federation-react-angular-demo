/**
 * APP COMPONENT (Root Component)
 * ================================
 * This is the root component for standalone mode.
 * When running independently (http://localhost:3001),
 * this wraps the LoginComponent with a header.
 *
 * When consumed by Shell via Module Federation,
 * only LoginComponent is used (not this wrapper).
 */
import { Component } from '@angular/core';
import { LoginComponent } from './login/login.component';

@Component({
  selector: 'app-root',
  standalone: true,
  // Import LoginComponent so we can use <app-login> in our template
  imports: [LoginComponent],
  template: `
    <div class="app-container">
      <header class="app-header">
        <div class="header-content">
          <div class="logo-section">
            <div class="logo-badge">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
            </div>
            <div class="header-text">
              <h1>🔐 Authentication MFE</h1>
              <p>Micro Frontend - Standalone Mode</p>
            </div>
          </div>
          <span class="status-badge">
            <span class="status-dot"></span>
            Running on :3001
          </span>
        </div>
      </header>

      <!-- The login component we built -->
      <app-login></app-login>
      
      <footer class="app-footer">
        <p>Built with Angular 17 + Module Federation</p>
        <div class="tech-stack">
          <span class="tech-badge">Angular</span>
          <span class="tech-badge">Module Federation</span>
          <span class="tech-badge">Webpack 5</span>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    .app-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    .app-header {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      padding: 20px 32px;
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .header-content {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .logo-section {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .logo-badge {
      width: 48px;
      height: 48px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    }

    .header-text h1 {
      font-size: 20px;
      font-weight: 700;
      color: #1a202c;
      margin-bottom: 2px;
      letter-spacing: -0.3px;
    }

    .header-text p {
      font-size: 13px;
      color: #718096;
      font-weight: 500;
    }

    .status-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: #f0fdf4;
      border: 1px solid #86efac;
      border-radius: 24px;
      font-size: 13px;
      font-weight: 600;
      color: #166534;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      background: #22c55e;
      border-radius: 50%;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% {
        opacity: 1;
        box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
      }
      50% {
        opacity: 0.8;
        box-shadow: 0 0 0 6px rgba(34, 197, 94, 0);
      }
    }

    .app-footer {
      text-align: center;
      padding: 40px 20px;
      color: rgba(255, 255, 255, 0.9);
    }

    .app-footer p {
      font-size: 14px;
      margin-bottom: 16px;
      font-weight: 500;
    }

    .tech-stack {
      display: flex;
      gap: 12px;
      justify-content: center;
      flex-wrap: wrap;
    }

    .tech-badge {
      padding: 6px 14px;
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      color: white;
      transition: all 0.2s;
    }

    .tech-badge:hover {
      background: rgba(255, 255, 255, 0.25);
      transform: translateY(-2px);
    }

    @media (max-width: 768px) {
      .app-header {
        padding: 16px 20px;
      }

      .header-content {
        flex-direction: column;
        gap: 16px;
      }

      .header-text h1 {
        font-size: 18px;
      }

      .status-badge {
        font-size: 12px;
        padding: 6px 12px;
      }
    }
  `]
})
export class AppComponent {}
