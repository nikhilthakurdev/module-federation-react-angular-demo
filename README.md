# 🚀 Module Federation Demo - React & Angular Micro-Frontends

A production-ready demonstration of **Webpack 5 Module Federation** showcasing cross-framework micro-frontend architecture with React and Angular.

[![React](https://img.shields.io/badge/React-18.2.0-61dafb?logo=react)](https://reactjs.org/)
[![Angular](https://img.shields.io/badge/Angular-17.0.0-dd0031?logo=angular)](https://angular.io/)
[![Webpack](https://img.shields.io/badge/Webpack-5.x-8dd6f9?logo=webpack)](https://webpack.js.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?logo=typescript)](https://www.typescriptlang.org/)

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [How It Works](#how-it-works)
- [Documentation](#documentation)

## 🎯 Overview

This project demonstrates a **real-world micro-frontend architecture** using Webpack 5 Module Federation. It showcases:

- ✅ **Cross-Framework Integration**: React and Angular working together seamlessly
- ✅ **Independent Deployment**: Each micro-frontend can be deployed separately
- ✅ **Shared Dependencies**: Only one React instance across all apps (reduced bundle size)
- ✅ **Runtime Integration**: Remote modules loaded on-demand, not at build time
- ✅ **Cross-Framework Communication**: Browser-native CustomEvents for decoupled architecture

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│       SHELL (Host - React)              │
│       http://localhost:3000             │
│  ┌────────────────────────────────┐    │
│  │  • React Router                 │    │
│  │  • AuthContext (Global State)   │    │
│  │  • AuthGuard (Route Protection) │    │
│  │  • Layout Component             │    │
│  └────────────────────────────────┘    │
└──────────┬──────────────┬───────────────┘
           │              │
   consumes│              │consumes
           │              │
┌──────────▼─────────┐   ┌▼─────────────────┐
│  AUTH MFE          │   │ DASHBOARD MFE     │
│  (Remote-Angular)  │   │ (Remote-React)    │
│  Port 3001         │   │ Port 3002         │
│                    │   │                   │
│  Exposes:          │   │ Exposes:          │
│  • LoginComponent  │   │ • DashboardWidget │
└────────────────────┘   └───────────────────┘
```

### Components:

1. **Shell (Host)** - React application that orchestrates and consumes remote MFEs
2. **Auth MFE (Remote)** - Angular-based authentication micro-frontend
3. **Dashboard MFE (Remote)** - React-based dashboard with widgets

## ✨ Key Features

### 🔐 Authentication Flow
- Angular login component integrated into React shell
- Cross-framework state management using React Context + localStorage
- Protected routes with AuthGuard
- Event-driven communication between frameworks

### 🎨 Module Federation
- **Host-Remote Pattern**: Shell consumes Auth and Dashboard remotes
- **Singleton Sharing**: Prevents duplicate React instances
- **Async Boundary Pattern**: Proper async module loading
- **Error Boundaries**: Graceful fallback for failed remote loads

### 🔄 Cross-Framework Communication
- CustomEvents API for framework-agnostic messaging
- Type-safe event contracts
- Decoupled architecture for maximum flexibility

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Shell** | React 18, React Router, TypeScript |
| **Auth MFE** | Angular 17, TypeScript |
| **Dashboard MFE** | React 18, TypeScript |
| **Module Federation** | Webpack 5 |
| **Build Tool** | Webpack, Webpack Dev Server |
| **State Management** | React Context API |
| **Styling** | CSS Modules |

## 🚀 Getting Started

### Prerequisites

- **Node.js**: >= 18.0.0
- **npm**: >= 9.0.0

### Installation

```bash
# Clone the repository
git clone https://github.com/nikhilthakurdev/module-federation-react-angular-demo.git

# Navigate to project directory
cd module-federation-react-angular-demo

# Install all dependencies
npm install
```

### Running the Application

#### Start All Services (Recommended)

```bash
npm run dev
```

This will start:
- **Shell** at http://localhost:3000 (Main application)
- **Auth MFE** at http://localhost:3001 (Angular login)
- **Dashboard MFE** at http://localhost:3002 (React dashboard)

#### Start Individual Services

```bash
# Terminal 1: Auth MFE
npm run dev:auth

# Terminal 2: Dashboard MFE
npm run dev:dashboard

# Terminal 3: Shell (start after remotes are running)
npm run dev:shell
```

### Test Credentials

```
Username: admin
Password: password
```

### Building for Production

```bash
npm run build
```

## 📁 Project Structure

```
microfront-end-federation-demo/
├── packages/
│   ├── shell/                    # Host application (React)
│   │   ├── src/
│   │   │   ├── components/       # Reusable components
│   │   │   ├── context/          # AuthContext
│   │   │   ├── pages/            # LoginPage, DashboardPage
│   │   │   └── styles/           # Global styles
│   │   ├── webpack.config.js     # Module Federation config
│   │   └── package.json
│   │
│   ├── mfe-auth/                 # Auth remote (Angular)
│   │   ├── src/
│   │   │   ├── app/              # Angular login component
│   │   │   └── bootstrap.ts      # Entry point
│   │   ├── webpack.config.js     # Exposes LoginComponent
│   │   └── package.json
│   │
│   └── mfe-dashboard/            # Dashboard remote (React)
│       ├── src/
│       │   └── components/       # Dashboard widgets
│       ├── webpack.config.js     # Exposes DashboardWidget
│       └── package.json
│
├── INTERVIEW_WALKTHROUGH.md      # Detailed interview guide
├── INTERVIEW_QUESTIONS.md        # 250+ Q&A
├── MODULE_FEDERATION_FLOW_DOCUMENTATION.md
└── package.json                  # Root workspace config
```

## 🔍 How It Works

### 1. **Module Federation Setup**

**Shell (Host) Configuration:**
```javascript
new ModuleFederationPlugin({
  name: 'shell',
  remotes: {
    mfeAuth: 'mfeAuth@http://localhost:3001/remoteEntry.js',
    mfeDashboard: 'mfeDashboard@http://localhost:3002/remoteEntry.js',
  },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true }
  }
})
```

**Remote Configuration (Auth MFE):**
```javascript
new ModuleFederationPlugin({
  name: 'mfeAuth',
  filename: 'remoteEntry.js',
  exposes: {
    './LoginComponent': './src/bootstrap.ts'
  }
})
```

### 2. **Async Boundary Pattern**

```typescript
// index.tsx - Creates async boundary
import('./bootstrap');

// bootstrap.tsx - Actual app initialization
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
```

**Why?** Module Federation requires async loading to initialize shared modules properly.

### 3. **Cross-Framework Communication**

**Angular → React:**
```typescript
// Angular component dispatches event
window.dispatchEvent(
  new CustomEvent('mfe:login:success', {
    detail: { username: this.username }
  })
);
```

**React receives event:**
```typescript
useEffect(() => {
  const handleLogin = (event: CustomEvent) => {
    login(event.detail.username);
    navigate('/dashboard');
  };
  window.addEventListener('mfe:login:success', handleLogin);
  return () => window.removeEventListener('mfe:login:success', handleLogin);
}, []);
```

## 📚 Documentation

- **[INTERVIEW_WALKTHROUGH.md](./INTERVIEW_WALKTHROUGH.md)** - Complete guide for technical interviews
- **[INTERVIEW_QUESTIONS.md](./INTERVIEW_QUESTIONS.md)** - 250+ interview Q&A
- **[MODULE_FEDERATION_FLOW_DOCUMENTATION.md](./MODULE_FEDERATION_FLOW_DOCUMENTATION.md)** - Detailed technical flow

## 🎓 Learning Resources

This project demonstrates:

1. **Module Federation Concepts**
   - Host-Remote pattern
   - Shared dependencies
   - Runtime module loading
   - Version management

2. **Micro-Frontend Architecture**
   - Independent deployment
   - Framework independence
   - Event-driven communication
   - State management across MFEs

3. **Production Best Practices**
   - Error boundaries
   - Lazy loading
   - Code splitting
   - Performance optimization

## 🐛 Common Issues & Solutions

### "Shared module is not available for eager consumption"
**Solution**: Use async boundary pattern (index.tsx → bootstrap.tsx)

### CORS Errors
**Solution**: Add proper CORS headers in webpack devServer configuration

### Multiple React Instances
**Solution**: Set `singleton: true` in shared configuration

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests
- Improve documentation

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Webpack Module Federation team for the amazing technology
- React and Angular communities for excellent documentation
- All contributors and users of this project

---

**Made with ❤️ for learning and demonstration purposes**

For questions or feedback, please open an issue or reach out!
