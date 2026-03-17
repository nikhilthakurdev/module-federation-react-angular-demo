# 🎯 Module Federation Project - Interview Walkthrough Guide

## Quick Project Overview
**Project Name**: Micro-Frontend Demo with Module Federation  
**Tech Stack**: React 18 (Shell + Dashboard MFE) + Angular 17 (Auth MFE)  
**Pattern**: Webpack 5 Module Federation  
**Architecture**: Host-Remote with Cross-Framework Communication  

---

## 🚀 How to Run (Demo This First!)

### Prerequisites Check
```bash
# Check Node.js version (need >= 18.0.0)
node --version

# Check npm version (need >= 9.0.0)
npm --version
```

### Installation & Startup
```bash
# 1. Install all dependencies (from root)
npm install

# 2. Start all micro-frontends simultaneously
npm run dev

# This runs 3 servers concurrently:
# - Shell:     http://localhost:3000  (Main app)
# - Auth MFE:  http://localhost:3001  (Angular login)
# - Dashboard: http://localhost:3002  (React widgets)
```

### Individual Startup (for debugging)
```bash
# Terminal 1: Auth MFE
npm run dev:auth

# Terminal 2: Dashboard MFE  
npm run dev:dashboard

# Terminal 3: Shell (after remotes are running)
npm run dev:shell
```

### Test Credentials
```
Username: admin
Password: password
```

---

## 📐 Architecture Explanation (Show Diagram)

```
┌─────────────────────────────────────────┐
│         SHELL (Host - React)            │
│         http://localhost:3000           │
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

**Key Interview Points:**
1. **Shell = Host**: Consumer of remote MFEs, main routing
2. **MFEs = Remotes**: Expose components via Module Federation
3. **Cross-Framework**: Angular and React coexist seamlessly
4. **Runtime Loading**: Remotes loaded on-demand, not at build time

---

## 🔑 Key Interview Talking Points

### 1. **Why Module Federation?**
Say this: *"I chose Module Federation over iframes or monorepo because..."*

**Benefits:**
- ✅ **True Micro-Frontends**: Independent deployment without rebuilding Shell
- ✅ **Shared Dependencies**: Only ONE React instance across all apps (saves bandwidth)
- ✅ **Framework Agnostic**: Mix Angular, React, Vue in same application
- ✅ **Lazy Loading**: Load remotes only when needed (performance)
- ✅ **Team Autonomy**: Different teams own different MFEs

**Comparison:**
| Approach | Bundle Size | Deploy Independently? | Share Dependencies? |
|----------|-------------|----------------------|---------------------|
| Module Federation | Small | ✅ Yes | ✅ Yes |
| iframes | Large | ✅ Yes | ❌ No |
| Monorepo | Very Large | ❌ No | ✅ Yes |

---

### 2. **Async Boundary Pattern (Critical!)**

**The Question**: "Why do you have index.tsx → bootstrap.tsx?"

**Your Answer**:
```tsx
// index.tsx (Entry point)
import('./bootstrap');  // Dynamic import creates async boundary

// bootstrap.tsx (Actual app)
import React from 'react';
import App from './App';
// ... app code
```

**Explanation**: 
- Module Federation needs time to fetch remoteEntry.js files
- If we import React synchronously in index.tsx, it fails with **"Shared module not available"**
- The dynamic import creates async boundary, allowing Module Federation to initialize shared modules
- This pattern is **required** for any app that consumes remotes

**Interview Gold**: "This is the #1 error developers face with Module Federation!"

---

### 3. **Cross-Framework Communication**

**The Question**: "How does Angular talk to React?"

**Your Answer**: "Browser-native CustomEvents"

**Implementation:**

**Angular (Sender) - login.component.ts:**
```typescript
private notifyShell() {
  window.dispatchEvent(
    new CustomEvent('mfe:login:success', {
      detail: { username: this.username },
      bubbles: true,    // Propagates up DOM
      composed: true    // Crosses shadow DOM
    })
  );
}
```

**React (Receiver) - LoginPage.tsx:**
```tsx
useEffect(() => {
  const handleLogin = (event: CustomEvent) => {
    const { username } = event.detail;
    login(username);
    navigate('/dashboard');
  };
  
  window.addEventListener('mfe:login:success', handleLogin);
  
  return () => {
    window.removeEventListener('mfe:login:success', handleLogin);
  };
}, []);
```

**Why CustomEvents?**
- ✅ Framework-agnostic (works with ANY framework)
- ✅ No dependencies needed
- ✅ Type-safe with TypeScript
- ✅ Decoupled architecture

**Alternatives** (mention these to show depth):
- Shared state library (Redux, Zustand) - requires coordination
- Props/Callbacks - only works same-framework
- localStorage - good for persistence
- URL parameters - limited data

---

### 4. **Module Federation Configuration**

**The Question**: "Walk me through your webpack config"

**Shell (Host) Configuration:**
```javascript
new ModuleFederationPlugin({
  name: 'shell',
  
  // Remote MFEs we consume
  remotes: {
    mfeAuth: 'mfeAuth@http://localhost:3001/remoteEntry.js',
    mfeDashboard: 'mfeDashboard@http://localhost:3002/remoteEntry.js',
  },
  
  // Shared dependencies (prevent duplication)
  shared: {
    react: {
      singleton: true,              // Only ONE React instance
      requiredVersion: '^18.2.0',   // Version constraint
      strictVersion: false          // Allow minor mismatch
    },
    'react-dom': { singleton: true }
  }
})
```

**Auth MFE (Remote) Configuration:**
```javascript
new ModuleFederationPlugin({
  name: 'mfeAuth',           // Must match Shell's remote name
  filename: 'remoteEntry.js', // Manifest file
  
  // Components we expose
  exposes: {
    './LoginComponent': './src/bootstrap.ts'
  },
  
  // Share Angular dependencies
  shared: ['@angular/core', '@angular/common']
})
```

**Key Concepts to Explain:**
1. **remotes vs exposes**: Host has remotes, Remote has exposes
2. **singleton**: Critical for React to prevent multiple instances
3. **remoteEntry.js**: Manifest file that describes what's available
4. **publicPath**: Must match server URLs exactly

---

### 5. **Dynamic Import Pattern**

**The Question**: "How do you load remote components?"

**Your Answer**: "Dynamic imports with error handling"

**Implementation:**
```tsx
// LoginPage.tsx
useEffect(() => {
  const loadAuthMFE = async () => {
    try {
      // Step 1: Module Federation dynamic import
      const { mount } = await import('mfeAuth/LoginComponent');
      
      // Step 2: Mount Angular into React DOM
      if (containerRef.current) {
        mount(containerRef.current);
      }
      
      // Step 3: Listen for cross-framework events
      window.addEventListener('mfe:login:success', handleLogin);
      
    } catch (error) {
      console.error('Failed to load Auth MFE:', error);
      // Show fallback UI
    }
  };
  
  loadAuthMFE();
  
  return () => {
    window.removeEventListener('mfe:login:success', handleLogin);
  };
}, []);
```

**What Happens Behind the Scenes:**
1. Webpack sees `import('mfeAuth/LoginComponent')`
2. Fetches `http://localhost:3001/remoteEntry.js`
3. Parses manifest to find exposed modules
4. Fetches actual component chunks
5. Returns exported functions/components
6. Mounts Angular app inside React div

---

### 6. **Authentication Flow**

**The Question**: "How does authentication work across MFEs?"

**Your Answer**: "React Context + localStorage + CustomEvents"

**Flow Diagram:**
```
User Submits Login (Angular MFE)
        ↓
Validation in Angular Component
        ↓
Dispatch CustomEvent 'mfe:login:success'
        ↓
React Shell catches event
        ↓
Updates AuthContext (Global State)
        ↓
Save to localStorage (Persistence)
        ↓
Navigate to /dashboard
        ↓
AuthGuard checks isAuthenticated
        ↓
Loads Dashboard MFE (React)
```

**Key Files:**

**AuthContext.tsx** (State Management):
```tsx
const AuthContext = createContext<AuthContextType>();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  useEffect(() => {
    // Restore from localStorage on mount
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
  }, []);
  
  const login = (username) => {
    const newUser = { username, email: `${username}@example.com` };
    setUser(newUser);
    setIsAuthenticated(true);
    localStorage.setItem('user', JSON.stringify(newUser));
  };
  
  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
```

**AuthGuard.tsx** (Route Protection):
```tsx
const AuthGuard = ({ children }) => {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

// Usage in App.tsx
<Route 
  path="/" 
  element={<AuthGuard><Layout /></AuthGuard>}
>
  <Route path="dashboard" element={<DashboardPage />} />
</Route>
```

---

## 🐛 Common Issues & Solutions (Great Interview Topic!)

### Issue 1: "Shared module is not available for eager consumption"

**Cause**: Synchronous import of shared module before Module Federation initializes

**Solution**: Use async boundary pattern
```tsx
// ❌ WRONG - index.tsx
import React from 'react';

// ✅ CORRECT - index.tsx
import('./bootstrap');
```

---

### Issue 2: Remote fails to load in production

**Cause**: Hardcoded localhost URLs in webpack config

**Solution**: Environment-aware configuration
```javascript
const REMOTES = {
  development: {
    mfeAuth: 'http://localhost:3001/remoteEntry.js'
  },
  production: {
    mfeAuth: 'https://auth.example.com/remoteEntry.js'
  }
};

remotes: {
  mfeAuth: `mfeAuth@${REMOTES[process.env.NODE_ENV].mfeAuth}`
}
```

---

### Issue 3: React Context doesn't work across MFEs

**Cause**: Multiple React instances due to missing singleton

**Solution**: Ensure singleton in shared config
```javascript
shared: {
  react: {
    singleton: true,  // ← THIS IS CRITICAL!
    requiredVersion: '^18.2.0'
  }
}
```

---

### Issue 4: CORS errors when loading remotes

**Cause**: Missing CORS headers

**Solution**: Add headers to webpack devServer
```javascript
devServer: {
  headers: {
    'Access-Control-Allow-Origin': '*'
  }
}
```

---

## 🎓 Advanced Topics (If They Go Deep)

### 1. **How would you handle versioning?**

**Answer**: Semantic versioning + version checking

```typescript
// In each MFE, export version
export const VERSION = '1.2.3';
export const REQUIRED_SHELL_VERSION = '^2.0.0';

// In Shell, check compatibility
const checkCompatibility = async () => {
  const { VERSION } = await import('mfeAuth/metadata');
  if (!semver.satisfies(VERSION, REQUIRED_SHELL_VERSION)) {
    throw new Error('Incompatible versions');
  }
};
```

---

### 2. **How would you handle rollbacks?**

**Answer**: Versioned deployments

```
CDN Structure:
/mfe-auth/
  /v1.2.3/remoteEntry.js  ← Current
  /v1.2.2/remoteEntry.js  ← Previous (fallback)
  /latest/remoteEntry.js  → symlink to v1.2.3

Rollback = Update config.json pointing to v1.2.2
```

---

### 3. **How would you test this?**

**Answer**: Multi-level testing strategy

```typescript
// 1. Unit Tests (Each MFE independently)
test('Login component emits event', () => {
  const spy = jest.spyOn(window, 'dispatchEvent');
  component.onLogin();
  expect(spy).toHaveBeenCalledWith(
    expect.objectContaining({ type: 'mfe:login:success' })
  );
});

// 2. Integration Tests (Mock remotes)
jest.mock('mfeAuth/LoginComponent', () => ({
  mount: jest.fn()
}));

// 3. E2E Tests (Playwright/Cypress)
test('Complete login flow', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await page.fill('[name="username"]', 'admin');
  await page.click('[type="submit"]');
  await expect(page).toHaveURL('/dashboard');
});
```

---

### 4. **What metrics would you track?**

**Answer**: 
- Remote load times (performance)
- Load error rates (reliability)
- Bundle sizes (bandwidth)
- Shared module usage (optimization)
- User journey across MFEs (analytics)

---

## 💡 Demo Script (Show Your Project)

### Step 1: Show Architecture (2 min)
"Let me show you the architecture diagram. We have a Shell app that hosts two remotes..."

### Step 2: Show Webpack Configs (3 min)
"The key to Module Federation is in the webpack configs. Notice how Shell has 'remotes' and Auth has 'exposes'..."

### Step 3: Run the App (5 min)
```bash
npm run dev
```
"Now watch - when I click login, the Angular component loads dynamically from port 3001..."

### Step 4: Show Network Tab (2 min)
"In DevTools Network tab, you can see the remoteEntry.js files being fetched at runtime..."

### Step 5: Show Code Flow (5 min)
"Let me trace the login flow: Angular dispatches event → React catches it → Updates context → Navigates..."

### Step 6: Handle Questions (3 min)
Be ready for: "What if a remote fails?", "How do you deploy?", "What about testing?"

---

## 🎯 Interview Success Checklist

Before the interview, practice saying:
- [ ] "I used Module Federation to achieve true micro-frontend architecture"
- [ ] "The async boundary pattern is critical for shared modules"
- [ ] "Cross-framework communication via CustomEvents"
- [ ] "Authentication state managed with React Context + localStorage"
- [ ] "Each MFE can be deployed independently without breaking others"
- [ ] "Shared dependencies prevent code duplication"
- [ ] "I implemented error boundaries for remote load failures"

---

## 📚 Quick Reference

### Repository Structure
```
microfront-end-federation-demo/
├── packages/
│   ├── shell/           # Host (React) - Port 3000
│   ├── mfe-auth/        # Remote (Angular) - Port 3001
│   └── mfe-dashboard/   # Remote (React) - Port 3002
├── package.json         # Root workspace config
└── INTERVIEW_QUESTIONS.md  # 250+ Q&A for deep dive
```

### Key Commands
```bash
npm run dev              # Start all apps
npm run build           # Production build
npm run dev:shell       # Shell only
npm run dev:auth        # Auth MFE only  
npm run dev:dashboard   # Dashboard MFE only
```

### Ports
- **3000**: Shell (Main Entry Point)
- **3001**: Auth MFE (Angular Login)
- **3002**: Dashboard MFE (React Widgets)

---

## 🚀 Final Tips

1. **Start with "Why"**: Explain business value before technical details
2. **Use Analogies**: "Module Federation is like Netflix - different shows (MFEs) on one platform (Shell)"
3. **Show Tradeoffs**: "I chose CustomEvents over Redux because it's framework-agnostic"
4. **Mention Production**: "In production, I'd use CDN URLs and implement health checks"
5. **Be Honest**: If you haven't implemented something, say "I haven't done that yet, but I'd approach it by..."

---

**Good luck with your interview! 🎉**

For detailed Q&A, see: [INTERVIEW_QUESTIONS.md](./INTERVIEW_QUESTIONS.md) (250+ questions!)
