/**
 * MFE-AUTH WEBPACK CONFIGURATION (REMOTE APPLICATION - ANGULAR)
 * ==============================================================
 * This is a REMOTE micro-frontend that EXPOSES Angular components to the Shell.
 * It's an Angular app that provides a Login component to be consumed by React Shell.
 * 
 * SPECIAL CHALLENGE:
 * - This is Angular, but Shell is React
 * - Module Federation enables cross-framework communication!
 */

const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const ModuleFederationPlugin = require('webpack/lib/container/ModuleFederationPlugin');

module.exports = {
  // Entry point for this Angular MFE
  entry: './src/main.ts',
  
  mode: 'development',
  
  // Development server configuration
  devServer: {
    port: 3001, // MFE-Auth runs on port 3001
    open: false, // Don't auto-open (Shell will be the main app)
    hot: false,  // HMR can be problematic with Angular, keep false for stability
    historyApiFallback: true,
    headers: {
      // CRITICAL: Allow Shell (React) to fetch this Angular remote's code
      'Access-Control-Allow-Origin': '*',
    },
  },
  
  output: {
    // CRITICAL: This URL must match what Shell expects in its remotes config
    // Shell config has: mfeAuth@http://localhost:3001/remoteEntry.js
    publicPath: 'http://localhost:3001/',
    clean: true,
    // Angular outputs need unique chunk names to avoid collisions
    uniqueName: 'mfeAuth',
  },
  
  resolve: {
    extensions: ['.ts', '.js'],
    // Angular may need these extensions
    mainFields: ['browser', 'module', 'main'],
  },
  
  // Loaders: Transform TypeScript for Angular
  module: {
    rules: [
      {
        // TypeScript files (Angular uses decorators)
        test: /\.ts$/,
        exclude: /node_modules/,
        use: [
          {
            loader: 'ts-loader',
            options: {
              // Faster compilation but less type checking
              transpileOnly: false,
              // Angular specific compiler options
              configFile: 'tsconfig.json',
            },
          },
        ],
      },
      {
        // CSS files (including Angular component styles)
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
      {
        // HTML files (Angular component templates)
        test: /\.html$/,
        use: 'html-loader',
        exclude: /index.html$/, // Don't process the main index.html
      },
    ],
  },
  
  plugins: [
    /**
     * MODULE FEDERATION PLUGIN - ANGULAR REMOTE CONFIGURATION
     * =========================================================
     * This Angular app acts as a REMOTE that EXPOSES components to React Shell.
     * This is CROSS-FRAMEWORK Module Federation!
     */
    new ModuleFederationPlugin({
      /**
       * NAME: Identifier for this remote
       * This must match what Shell expects: mfeAuth@http://localhost:3001/remoteEntry.js
       */
      name: 'mfeAuth',
      
      /**
       * FILENAME: The manifest file that describes what this remote exposes
       * Shell will fetch this file first to know what's available
       */
      filename: 'remoteEntry.js',
      
      /**
       * EXPOSES: Angular components made available to consumers (React Shell)
       * =====================================================================
       * Format: './LocalName': './path/to/bootstrapper'
       * 
       * NOTE: We expose a bootstrapper file, not the component directly.
       * This is because Angular components need to be bootstrapped properly
       * to work in a non-Angular host (React).
       * 
       * Shell will import it like: import('mfeAuth/LoginComponent')
       */
      exposes: {
        './LoginComponent': './src/bootstrap',
      },
      
      /**
       * SHARED DEPENDENCIES: Share libraries with the host
       * ===================================================
       * Angular apps have different dependencies than React.
       * We DON'T share Angular modules with Shell (Shell is React).
       * We only share truly universal libraries if needed.
       */
      shared: {
        // Note: Angular (@angular/*) NOT shared with React Shell
        // Each framework maintains its own runtime
        
        // Share common utilities if you add them later
        // 'rxjs': { singleton: true, requiredVersion: '^7.8.1' },
      },
    }),
    
    /**
     * HTML WEBPACK PLUGIN
     * Creates an index.html so this Angular app can also run standalone
     */
    new HtmlWebpackPlugin({
      template: './public/index.html',
      title: 'MFE-Auth - Standalone Mode',
    }),
  ],
  
  /**
   * Optimization settings for Angular
   */
  optimization: {
    // Don't minimize in development for easier debugging
    minimize: false,
    runtimeChunk: false,
  },
};

/**
 * HOW THIS ANGULAR REMOTE WORKS WITH REACT SHELL:
 * ================================================
 * 
 * 1. This Angular app runs independently on http://localhost:3001
 * 2. Webpack creates remoteEntry.js at http://localhost:3001/remoteEntry.js
 * 3. React Shell fetches remoteEntry.js to discover what's exposed
 * 4. Shell dynamically imports: import('mfeAuth/LoginComponent')
 * 5. The bootstrap file creates an Angular component and wraps it as Web Component
 * 6. React Shell consumes it like any other component (but it's Angular inside!)
 * 
 * CROSS-FRAMEWORK MAGIC:
 * ======================
 * React Shell <---- Module Federation ----> Angular Remote
 *    (Host)                                   (Provider)
 * 
 * The Shell doesn't know it's Angular!
 * Angular is encapsulated and exposed as a standard module.
 * 
 * DUAL MODE:
 * ==========
 * - Can run standalone as a full Angular app for development/testing
 * - Can be consumed by React Shell in module federation mode
 * 
 * KEY DIFFERENCES FROM REACT REMOTE:
 * ===================================
 * - Uses ts-loader (not babel-loader)
 * - hot: false (Angular HMR can be tricky)
 * - Exposes bootstrap file (not component directly)
 * - No shared React dependencies
 * - Angular maintains its own runtime
 */