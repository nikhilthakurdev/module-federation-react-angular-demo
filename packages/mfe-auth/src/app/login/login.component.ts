/**
 * LOGIN COMPONENT (Angular Standalone Component)
 * ===============================================
 * This is the main component exposed via Module Federation.
 * React Shell will consume this Angular component!
 *
 * KEY ANGULAR CONCEPTS USED:
 * - @Component decorator: Tells Angular this class is a component
 * - standalone: true: No NgModule needed (Angular 17+ pattern)
 * - template: Inline HTML template
 * - styles: Inline CSS styles
 * - FormsModule: Enables [(ngModel)] two-way binding
 */
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  // The HTML tag for this component: <app-login></app-login>
  selector: 'app-login',

  // Angular 17+ standalone mode - no NgModule required!
  standalone: true,

  // Modules this component needs
  // CommonModule = *ngIf, *ngFor, pipes etc.
  // FormsModule  = [(ngModel)] two-way binding
  imports: [CommonModule, FormsModule],

  // Inline template (better for Module Federation)
  template: `
    <div class="login-wrapper">
      <div class="login-container">
        <!-- Logo & Header -->
        <div class="login-header">
          <div class="logo-circle">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </div>
          <h1>Welcome Back</h1>
          <p class="subtitle">Sign in to access your dashboard</p>
        </div>

        <!-- Success State -->
        <div class="success-state" *ngIf="isLoggedIn">
          <div class="success-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <h2>You're all set!</h2>
          <p class="welcome-message">{{ message }}</p>
          <button class="btn-secondary" (click)="onLogout()">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
            Sign Out
          </button>
        </div>
        
        <!-- Login Form -->
        <form class="login-form" *ngIf="!isLoggedIn" (submit)="$event.preventDefault(); onLogin()">
          <div class="input-group">
            <label for="username">Username</label>
            <div class="input-wrapper">
              <svg class="input-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
              <input 
                id="username" 
                type="text" 
                [(ngModel)]="username" 
                placeholder="Enter your username"
                [class.has-error]="showError && !username"
                name="username"
              />
            </div>
          </div>
          
          <div class="input-group">
            <label for="password">Password</label>
            <div class="input-wrapper">
              <svg class="input-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <input 
                id="password" 
                type="password" 
                [(ngModel)]="password" 
                placeholder="Enter your password"
                [class.has-error]="showError && !password"
                name="password"
              />
            </div>
          </div>

          <div class="form-footer">
            <label class="remember-me">
              <input type="checkbox" [(ngModel)]="rememberMe" name="rememberMe">
              <span>Remember me</span>
            </label>
            <a href="#" class="forgot-password" (click)="$event.preventDefault()">Forgot password?</a>
          </div>

          <button 
            type="submit"
            class="btn-primary" 
            [disabled]="isLoading"
            [class.loading]="isLoading"
          >
            <span *ngIf="!isLoading">Sign In</span>
            <span *ngIf="isLoading" class="spinner"></span>
          </button>

          <div class="error-message" *ngIf="message && !isLoggedIn">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            {{ message }}
          </div>
        </form>

        <div class="login-footer" *ngIf="!isLoggedIn">
          <p class="demo-hint">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="16" x2="12" y2="12"></line>
              <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>
            Demo credentials: <strong>admin</strong> / <strong>password</strong>
          </p>
        </div>
      </div>
    </div>
  `,

  // Inline styles (better for Module Federation)
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

    * {
      box-sizing: border-box;
    }

    .login-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      position: relative;
      overflow: hidden;
    }

    .login-wrapper::before {
      content: '';
      position: absolute;
      width: 600px;
      height: 600px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 50%;
      top: -300px;
      right: -300px;
      animation: float 20s infinite ease-in-out;
    }

    .login-wrapper::after {
      content: '';
      position: absolute;
      width: 400px;
      height: 400px;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 50%;
      bottom: -200px;
      left: -200px;
      animation: float 15s infinite ease-in-out reverse;
    }

    @keyframes float {
      0%, 100% { transform: translate(0, 0) scale(1); }
      50% { transform: translate(30px, -30px) scale(1.1); }
    }

    .login-container {
      background: #ffffff;
      border-radius: 24px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      width: 100%;
      max-width: 440px;
      padding: 48px 40px;
      position: relative;
      z-index: 1;
      animation: slideUp 0.5s ease-out;
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .login-header {
      text-align: center;
      margin-bottom: 40px;
    }

    .logo-circle {
      width: 64px;
      height: 64px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 24px;
      color: white;
      box-shadow: 0 8px 24px rgba(102, 126, 234, 0.4);
    }

    .login-header h1 {
      font-size: 28px;
      font-weight: 700;
      color: #1a202c;
      margin: 0 0 8px 0;
      letter-spacing: -0.5px;
    }

    .subtitle {
      font-size: 15px;
      color: #718096;
      margin: 0;
      font-weight: 400;
    }

    .login-form {
      animation: fadeIn 0.4s ease-out 0.2s both;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .input-group {
      margin-bottom: 24px;
    }

    .input-group label {
      display: block;
      font-size: 14px;
      font-weight: 600;
      color: #2d3748;
      margin-bottom: 8px;
    }

    .input-wrapper {
      position: relative;
    }

    .input-icon {
      position: absolute;
      left: 16px;
      top: 50%;
      transform: translateY(-50%);
      color: #a0aec0;
      pointer-events: none;
      transition: color 0.2s;
    }

    .input-wrapper input {
      width: 100%;
      padding: 14px 16px 14px 48px;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      font-size: 15px;
      font-family: inherit;
      transition: all 0.2s ease;
      background: #f7fafc;
    }

    .input-wrapper input:focus {
      outline: none;
      border-color: #667eea;
      background: #ffffff;
      box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
    }

    .input-wrapper input:focus + .input-icon,
    .input-wrapper:focus-within .input-icon {
      color: #667eea;
    }

    .input-wrapper input.has-error {
      border-color: #fc8181;
      background: #fff5f5;
    }

    .form-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .remember-me {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      color: #4a5568;
      cursor: pointer;
      user-select: none;
    }

    .remember-me input[type="checkbox"] {
      width: 18px;
      height: 18px;
      cursor: pointer;
      accent-color: #667eea;
    }

    .forgot-password {
      font-size: 14px;
      color: #667eea;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s;
    }

    .forgot-password:hover {
      color: #764ba2;
    }

    .btn-primary {
      width: 100%;
      padding: 16px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 12px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
      position: relative;
      overflow: hidden;
    }

    .btn-primary::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
      transition: left 0.5s;
    }

    .btn-primary:hover:not(:disabled)::before {
      left: 100%;
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
    }

    .btn-primary:active:not(:disabled) {
      transform: translateY(0);
    }

    .btn-primary:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .btn-primary.loading {
      pointer-events: none;
    }

    .spinner {
      display: inline-block;
      width: 20px;
      height: 20px;
      border: 3px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      border-top-color: white;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .error-message {
      margin-top: 16px;
      padding: 14px 16px;
      background: #fff5f5;
      border: 1px solid #feb2b2;
      border-radius: 12px;
      color: #c53030;
      font-size: 14px;
      display: flex;
      align-items: center;
      gap: 10px;
      animation: shake 0.4s ease;
    }

    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-10px); }
      75% { transform: translateX(10px); }
    }

    .error-message svg {
      flex-shrink: 0;
    }

    .login-footer {
      margin-top: 32px;
      padding-top: 24px;
      border-top: 1px solid #e2e8f0;
    }

    .demo-hint {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      font-size: 13px;
      color: #718096;
      margin: 0;
      background: #f7fafc;
      padding: 12px 16px;
      border-radius: 8px;
    }

    .demo-hint svg {
      flex-shrink: 0;
      color: #667eea;
    }

    .demo-hint strong {
      color: #2d3748;
      font-weight: 600;
    }

    /* Success State */
    .success-state {
      text-align: center;
      animation: scaleIn 0.5s ease-out;
    }

    @keyframes scaleIn {
      from {
        opacity: 0;
        transform: scale(0.9);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }

    .success-icon {
      width: 80px;
      height: 80px;
      background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 24px;
      color: white;
      box-shadow: 0 8px 24px rgba(72, 187, 120, 0.4);
      animation: successPulse 2s infinite;
    }

    @keyframes successPulse {
      0%, 100% { box-shadow: 0 8px 24px rgba(72, 187, 120, 0.4); }
      50% { box-shadow: 0 8px 32px rgba(72, 187, 120, 0.6); }
    }

    .success-state h2 {
      font-size: 24px;
      font-weight: 700;
      color: #1a202c;
      margin: 0 0 12px 0;
    }

    .welcome-message {
      font-size: 15px;
      color: #4a5568;
      margin: 0 0 32px 0;
    }

    .btn-secondary {
      padding: 14px 32px;
      background: #f7fafc;
      color: #4a5568;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .btn-secondary:hover {
      background: #edf2f7;
      border-color: #cbd5e0;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .btn-secondary svg {
      transition: transform 0.2s;
    }

    .btn-secondary:hover svg {
      transform: translateX(2px);
    }

    /* Responsive */
    @media (max-width: 480px) {
      .login-container {
        padding: 32px 24px;
      }

      .login-header h1 {
        font-size: 24px;
      }

      .form-footer {
        flex-direction: column;
        gap: 12px;
        align-items: flex-start;
      }
    }
  `]
})
export class LoginComponent {
  // Component state (similar to React's useState)
  username = '';
  password = '';
  message = '';
  isLoggedIn = false;
  isLoading = false;
  showError = false;
  rememberMe = false;

  /**
   * Login handler - called when user clicks the Login button
   * In a real app, this would call an API service
   */
  onLogin(): void {
    this.showError = false;
    
    // Validate inputs
    if (!this.username || !this.password) {
      this.showError = true;
      return;
    }

    // Simulate API call with loading state
    this.isLoading = true;
    
    setTimeout(() => {
      // Demo credentials - in production, use an auth service!
      if (this.username === 'admin' && this.password === 'password') {
        this.isLoggedIn = true;
        this.message = `Welcome back, ${this.username}! You have successfully logged in.`;
        this.isLoading = false;
        
        // Notify Shell about successful login
        this.notifyShell();
      } else {
        this.isLoggedIn = false;
        this.message = 'Invalid credentials. Please try again.';
        this.isLoading = false;
        this.showError = true;
      }
    }, 1000); // Simulate network delay
  }

  /**
   * Notify Shell application about login success
   * Uses CustomEvent to communicate cross-framework
   */
  // Cross-Framework Communication
  private notifyShell(): void {
    const event = new CustomEvent('mfe:login:success', {
      detail: { username: this.username },
      bubbles: true,
      composed: true
    });
    window.dispatchEvent(event);
  }

  /**
   * Logout handler - resets the form state
   */
  onLogout(): void {
    this.username = '';
    this.password = '';
    this.message = '';
    this.isLoggedIn = false;
    this.showError = false;
    this.rememberMe = false;
  }
}
