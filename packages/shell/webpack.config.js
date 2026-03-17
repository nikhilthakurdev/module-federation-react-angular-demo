/**
 * SHELL APP WEBPACK CONFIGURATION (HOST APPLICATION)
 * ==================================================
 * This is the HOST/CONTAINER app that loads remote micro-frontends.
 * It acts as the main application that orchestrates other MFEs.
 */

const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const ModuleFederationPlugin = require('webpack/lib/container/ModuleFederationPlugin');

module.exports = {
  // Entry point: Where Webpack starts bundling
  entry: './src/index.tsx',
  
  mode: 'development',
  
  // Development server configuration
  devServer: {
    port: 3000, // Shell app runs on port 3000
    open: true, // Opens browser automatically
    hot: true,  // Hot Module Replacement for live updates
    historyApiFallback: true, // Support for React Router (SPA routing)
    headers: {
      // Allow other origins to access this app (needed for Module Federation)
      'Access-Control-Allow-Origin': '*',
    },
  },
  
  output: {
    // CRITICAL: This URL is used by remote apps to know where Shell is hosted
    publicPath: 'http://localhost:3000/',
    clean: true, // Clean dist folder before each build
  },
  
  // File extensions to resolve (so you don't need to type .tsx, .ts, etc.)
  resolve: {
    extensions: ['.tsx', '.ts', '.js', '.jsx'],
  },
  
  // Loaders: How to transform files before bundling
  module: {
    rules: [
      {
        // TypeScript + React files
        test: /\.(ts|tsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              '@babel/preset-react',      // Transform JSX to JS
              '@babel/preset-typescript', // Transform TypeScript to JS
            ],
          },
        },
      },
      {
        // CSS files
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  
  plugins: [
    /**
     * MODULE FEDERATION PLUGIN - THE MAGIC HAPPENS HERE!
     * ===================================================
     * This plugin enables Webpack Module Federation.
     * Shell acts as a HOST (consumer) of remote micro-frontends.
     */
    new ModuleFederationPlugin({
      // Name of this app in the federation
      name: 'shell',
      
      /**
       * REMOTES: Remote micro-frontends that this host will consume
       * Format: localName: 'remoteName@remoteURL/remoteEntry.js'
       * 
       * - localName: How you'll import it in your code (e.g., import('mfeAuth/LoginComponent'))
       * - remoteName: The 'name' defined in the remote's webpack config
       * - remoteURL: Where the remote app is running + its remoteEntry.js file
       */
      remotes: {
        // Angular Auth MFE running on port 3001
        mfeAuth: 'mfeAuth@http://localhost:3001/remoteEntry.js',
        
        // React Dashboard MFE running on port 3002
        mfeDashboard: 'mfeDashboard@http://localhost:3002/remoteEntry.js',
      },
      
      /**
       * SHARED DEPENDENCIES: Share libraries between host and remotes
       * =============================================================
       * Instead of each app bundling React separately, they all share one instance.
       * This saves bandwidth and ensures compatibility.
       */
      shared: {
        react: {
          singleton: true,          // Only one instance of React in the entire app
          requiredVersion: '^18.2.0', // Version constraint
          eager: true,              // Load immediately (needed for host app)
        },
        'react-dom': {
          singleton: true,          // Only one instance of ReactDOM
          requiredVersion: '^18.2.0',
          eager: true,
        },
        'react-router-dom': {
          singleton: true,          // Share routing library
          requiredVersion: '^6.20.0',
          // Note: Not eager, lazy-loaded when needed
        },
      },
    }),
    
    /**
     * HTML WEBPACK PLUGIN
     * Creates index.html with script tags automatically injected
     */
    new HtmlWebpackPlugin({
      template: './public/index.html',
      title: 'Shell App - Module Federation',
    }),
  ],
};

/**
 * HOW MODULE FEDERATION WORKS IN THIS SETUP:
 * ===========================================
 * 
 * 1. Shell App starts on http://localhost:3000
 * 2. Shell loads its own code
 * 3. Shell fetches remoteEntry.js from:
 *    - http://localhost:3001/remoteEntry.js (Auth MFE)
 *    - http://localhost:3002/remoteEntry.js (Dashboard MFE)
 * 4. When you import a remote component:
 *    - import('mfeAuth/LoginComponent')
 *    - Webpack dynamically loads it from the remote app
 * 5. Shared dependencies (React) are loaded once and reused
 * 
 * RELATIONSHIP:
 * =============
 * Shell (Host) ----consumes----> MFE-Auth (Remote)
 *              \
 *               --consumes----> MFE-Dashboard (Remote)
 */