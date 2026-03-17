/**
 * BOOTSTRAP.TS - Module Federation Bridge
 * =========================================
 * THIS IS THE FILE EXPOSED TO THE SHELL via Module Federation!
 * 
 * webpack.config.js has:
 *   exposes: { './LoginComponent': './src/bootstrap' }
 * 
 * So when Shell does: import('mfeAuth/LoginComponent')
 * ...it gets THIS file!
 * 
 * WHAT THIS FILE DOES:
 * 1. In STANDALONE mode: Bootstraps the full Angular app
 * 2. When CONSUMED by Shell: Exports a mount() function
 *    that creates the Angular app inside a given DOM element
 * 
 * CROSS-FRAMEWORK PATTERN:
 * ========================
 * React Shell calls mount(element) → This creates Angular app inside that element
 * React doesn't know it's Angular - it just calls a function!
 */
import 'zone.js'; // Angular requires Zone.js for change detection
import '@angular/compiler'; // CRITICAL: Import JIT compiler for runtime compilation
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { LoginComponent } from './app/login/login.component';

/**
 * STANDALONE MODE: Bootstrap the full Angular app
 * Only runs when this app is opened directly (http://localhost:3001)
 * The <app-root> element exists in public/index.html
 */
console.log('[MFE-Auth] Bootstrap starting...', { 
  readyState: document.readyState,
  hasWindow: typeof window !== 'undefined'
});

if (typeof window !== 'undefined') {
  // Wait for DOM to be ready before bootstrapping
  if (document.readyState === 'loading') {
    console.log('[MFE-Auth] Waiting for DOMContentLoaded...');
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    console.log('[MFE-Auth] DOM already ready, initializing immediately...');
    initApp();
  }
}

function initApp() {
  console.log('[MFE-Auth] initApp called');
  const rootElement = document.getElementById('app-root') || document.querySelector('app-root');
  console.log('[MFE-Auth] Root element:', rootElement);

  if (rootElement) {
    console.log('[MFE-Auth] Bootstrapping AppComponent...');
    // Bootstrap Angular app in standalone mode
    bootstrapApplication(AppComponent)
      .then(() => console.log('[MFE-Auth] Bootstrap successful!'))
      .catch((err: Error) => console.error('[MFE-Auth] Angular bootstrap error:', err));
  } else {
    console.error('[MFE-Auth] ERROR: Could not find app-root element!');
  }
}

/**
 * MOUNT FUNCTION: Used by React Shell to embed this Angular component
 * ====================================================================
 * This is the KEY function for cross-framework Module Federation!
 * 
 * How Shell uses it:
 *   const { mount } = await import('mfeAuth/LoginComponent');
 *   mount(document.getElementById('auth-container'));
 * 
 * @param element - The DOM element where Angular should render
 */
export function mount(element: HTMLElement): void {
  // Create an <app-login> tag inside the provided element
  const appLogin = document.createElement('app-login');
  element.appendChild(appLogin);

  // Bootstrap Angular with LoginComponent directly
  bootstrapApplication(LoginComponent, {
    providers: [],
  })
    .catch((err: Error) => console.error('Angular mount error:', err));
}

/**
 * Also export the component class itself
 * Shell might need it for type information
 */
export { LoginComponent };
