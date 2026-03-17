/**
 * MFE-DASHBOARD WEBPACK CONFIGURATION (REMOTE APPLICATION)
 * =========================================================
 * This is a REMOTE micro-frontend that EXPOSES components to the Shell.
 * It's a React app that provides a Dashboard Widget component.
 * 
 * KEY DIFFERENCES FROM SHELL:
 * - Shell has "remotes" (it consumes)
 * - This has "exposes" (it provides)
 */

const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const ModuleFederationPlugin = require('webpack/lib/container/ModuleFederationPlugin');

module.exports = {
  // Entry point for this MFE
  entry: './src/index.tsx',
  
  mode: 'development',
  
  // Development server configuration
  devServer: {
    port: 3002, // MFE-Dashboard runs on port 3002
    open: false, // Don't auto-open (Shell will be the main app)
    hot: true,
    historyApiFallback: true,
    headers: {
      // CRITICAL: Allow Shell to fetch this remote's code (CORS)
      'Access-Control-Allow-Origin': '*',
    },
  },
  
  output: {
    // CRITICAL: This URL must match what Shell expects in its remotes config
    // Shell config has: mfeDashboard@http://localhost:3002/remoteEntry.js
    publicPath: 'http://localhost:3002/',
    clean: true,
  },
  
  resolve: {
    extensions: ['.tsx', '.ts', '.js', '.jsx'],
  },
  
  // Loaders: Transform TypeScript + React
  module: {
    rules: [
      {
        test: /\.(ts|tsx)$/,
        exclude: /node_modules/,
        use: [
          {
            loader: 'ts-loader',
            options: {
              transpileOnly: true, // Faster builds
            },
          },
        ],
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  
  plugins: [
    /**
     * MODULE FEDERATION PLUGIN - REMOTE CONFIGURATION
     * ================================================
     * This app acts as a REMOTE that EXPOSES components to consumers (Shell).
     */
    new ModuleFederationPlugin({
      /**
       * NAME: Identifier for this remote
       * This must match what Shell expects: mfeDashboard@http://localhost:3002/remoteEntry.js
       */
      name: 'mfeDashboard',
      
      /**
       * FILENAME: The manifest file that describes what this remote exposes
       * Shell will fetch this file first to know what's available
       * Default is 'remoteEntry.js' - keep it consistent!
       */
      filename: 'remoteEntry.js',
      
      /**
       * EXPOSES: Components/modules this remote makes available to consumers
       * =====================================================================
       * Format: './LocalName': './path/to/component'
       * 
       * Shell will import it like: import('mfeDashboard/DashboardWidget')
       *                                          ^           ^
       *                                    remote name    exposed name
       */
      exposes: {
        './DashboardWidget': './src/components/DashboardWidget',
      },
      
      /**
       * SHARED DEPENDENCIES: Share libraries with the host
       * ===================================================
       * Remote apps DON'T use eager:true because they're not the entry point.
       * They will use the shared modules provided by the Shell.
       */
      shared: {
        react: {
          singleton: true,          // Use the same React instance as Shell
          requiredVersion: '^18.2.0',
          // NO eager:true - Remote apps should use Shell's React
        },
        'react-dom': {
          singleton: true,
          requiredVersion: '^18.2.0',
          // NO eager:true
        },
      },
    }),
    
    /**
     * HTML WEBPACK PLUGIN
     * Creates an index.html so this app can also run standalone for testing
     */
    new HtmlWebpackPlugin({
      template: './public/index.html',
      title: 'MFE-Dashboard - Standalone Mode',
    }),
  ],
};

/**
 * HOW THIS REMOTE WORKS:
 * =======================
 * 
 * 1. This app runs independently on http://localhost:3002
 * 2. Webpack creates a remoteEntry.js file at http://localhost:3002/remoteEntry.js
 * 3. Shell fetches remoteEntry.js to discover what's exposed
 * 4. Shell dynamically imports: import('mfeDashboard/DashboardWidget')
 * 5. Webpack loads the DashboardWidget code from this remote
 * 6. Both Shell and this remote share the same React instance (no duplication!)
 * 
 * RELATIONSHIP:
 * =============
 * Shell (Consumer) ----imports----> MFE-Dashboard (Provider/Remote)
 *                    via Module Federation
 * 
 * DUAL MODE:
 * ==========
 * - Can run standalone for development/testing
 * - Can be consumed by Shell in module federation mode
 */
