/**
 * MAIN.TS - Angular Entry Point
 * ==============================
 * Same bootstrap pattern as mfe-dashboard!
 * 
 * index.tsx had:  import('./bootstrap')
 * main.ts has:    import('./bootstrap')
 * 
 * The dynamic import() creates an async boundary so
 * Module Federation can negotiate shared dependencies first.
 */
import('./bootstrap');
