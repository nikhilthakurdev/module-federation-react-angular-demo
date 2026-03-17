/**
 * ENTRY POINT - Module Federation Bootstrap Pattern
 * ==================================================
 * 
 * WHY THIS FILE IS SO SMALL:
 * Module Federation needs to negotiate shared dependencies (like React)
 * BEFORE any code runs. If we import React directly here, it crashes
 * because the shared modules haven't been initialized yet.
 * 
 * SOLUTION: Dynamic import() creates an async boundary.
 * Webpack loads shared deps first, THEN loads bootstrap.tsx.
 */
import('./bootstrap');