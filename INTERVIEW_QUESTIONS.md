# Module Federation - Interview Questions & Answers

## 📚 Table of Contents
1. [Conceptual Questions](#conceptual-questions)
2. [Technical Implementation](#technical-implementation)
3. [Architecture & Design](#architecture--design)
4. [Debugging & Troubleshooting](#debugging--troubleshooting)
5. [Advanced Scenarios](#advanced-scenarios)
6. [Real-World Experience](#real-world-experience)

---

## 🧠 Conceptual Questions

### Q1: What is Module Federation and why would you use it?

**Answer:**
Module Federation is a Webpack 5 feature that enables **runtime code sharing** between JavaScript applications. It's essentially a way to implement micro-frontends architecture.

**Why use it:**
- **Independent Deployments:** Deploy each micro-frontend separately without rebuilding others
- **Technology Agnostic:** Mix React, Angular, Vue in same application
- **Code Sharing:** Share dependencies (like React) at runtime, not build time
- **Team Autonomy:** Different teams can work on different parts independently
- **Performance:** Lazy load parts of the application on demand

**Real-world analogy:**
Think of it like Netflix shows - they're all separate productions (different teams, different schedules) but all accessible through one platform (Netflix app).

---

### Q2: Explain the difference between a Host and a Remote in Module Federation.

**Answer:**

| Aspect | Host (Shell) | Remote (MFE) |
|--------|-------------|--------------|
| **Role** | Consumer | Provider |
| **Configuration** | Has `remotes: {}` | Has `exposes: {}` |
| **Analogy** | Netflix App | Individual Shows |
| **Example** | Main application with routing | Login component, Dashboard widget |
| **Startup** | Loads first | Loaded on demand |

**In our project:**
```javascript
// Shell (Host)
remotes: {
  mfeAuth: 'mfeAuth@http://localhost:3001/remoteEntry.js'
}

// Auth MFE (Remote)
exposes: {
  './LoginComponent': './src/bootstrap.ts'
}
```

**Key Point:** A single app can be BOTH host and remote!

---

### Q3: What is the purpose of the async boundary pattern (index.tsx → bootstrap.tsx)?

**Answer:**

**The Pattern:**
```tsx
// index.tsx
import('./bootstrap');

// bootstrap.tsx
import App from './App';
// ... actual app code
```

**Purpose:**
1. **Creates Async Boundary:** Gives Webpack time to set up Module Federation
2. **Fetches Remotes:** Allows downloading of remoteEntry.js files before app starts
3. **Prevents Errors:** Without this, remotes aren't available when app tries to use them

**What happens:**
```
1. index.tsx loads (synchronous)
2. import('./bootstrap') returns Promise
3. Module Federation initializes
4. Fetches all remoteEntry.js files
5. Promise resolves
6. bootstrap.tsx executes
7. App has access to remotes ✅
```

**Interview Tip:** Mention that this is **required** for any app that consumes remotes, but optional for apps that only expose modules.

---

### Q4: How do you handle communication between micro-frontends built with different frameworks?

**Answer:**

Our project uses **CustomEvents** for Angular ↔ React communication:

**Why CustomEvents?**
- ✅ Framework-agnostic (works with ANY framework)
- ✅ Browser-native API (no dependencies)
- ✅ Decoupled (sender doesn't know about receiver)
- ✅ Type-safe with TypeScript

**Implementation:**

**Sender (Angular):**
```typescript
window.dispatchEvent(
  new CustomEvent('mfe:login:success', {
    detail: { username: 'admin' },
    bubbles: true
  })
);
```

**Receiver (React):**
```tsx
window.addEventListener('mfe:login:success', (event) => {
  const { username } = event.detail;
  login(username);
});
```

**Alternative Approaches:**
1. **Shared State Library:** Redux, Zustand (requires coordination)
2. **Props/Callbacks:** Only works for same-framework
3. **URL Parameters:** Limited data transfer
4. **localStorage/sessionStorage:** For persistent data
5. **Global Objects:** `window.sharedStore` (not recommended)

**Best for interviews:** Mention CustomEvents first, then show you know alternatives and their tradeoffs.

---

### Q5: What is the `singleton` property in shared dependencies and why is it important?

**Answer:**

```javascript
shared: {
  react: {
    singleton: true,    // Only ONE instance
    requiredVersion: '^18.2.0'
  }
}
```

**What it does:**
- Ensures only **ONE** version of React exists across all micro-frontends
- If multiple versions are requested, Module Federation picks one

**Why it's critical for React:**

**Without singleton:**
```
Shell loads React 18.2.0
Auth MFE loads React 18.1.0
Dashboard loads React 18.2.0
↓
❌ Three React instances
❌ Context doesn't work across boundaries
❌ Hooks break
❌ Bundle size bloated
```

**With singleton:**
```
Module Federation: "All use React 18.2.0"
↓
✅ One React instance
✅ Context works
✅ Hooks work
✅ Smaller bundle
```

**Interview Pro Tip:** Mention that singleton is especially critical for frameworks with global state (React, Angular), but less important for utilities (lodash, axios).

---

## 💻 Technical Implementation

### Q6: Walk me through what happens when you write `import('mfeAuth/LoginComponent')`.

**Answer:**

**Step-by-step breakdown:**

```tsx
const { mount } = await import('mfeAuth/LoginComponent');
```

**1. Webpack Parses Import:**
- Sees `mfeAuth` prefix
- Checks webpack config for `remotes.mfeAuth`
- Finds: `'mfeAuth@http://localhost:3001/remoteEntry.js'`

**2. Fetches Manifest:**
```
HTTP GET → http://localhost:3001/remoteEntry.js
Response: JavaScript file containing metadata
```

**3. Parses Manifest:**
```javascript
// remoteEntry.js contains:
{
  exposes: {
    './LoginComponent': './src/bootstrap.ts'
  }
}
```

**4. Fetches Actual Code:**
```
HTTP GET → http://localhost:3001/src_bootstrap_ts.js
Response: Bundled LoginComponent code
```

**5. Checks Shared Dependencies:**
- Sees LoginComponent needs React
- Checks if Host already has React
- Uses Host's React (avoids duplicate)

**6. Returns Module:**
```tsx
{ mount: function(element) { ... } }
```

**7. Executes:**
```tsx
mount(containerRef.current); // Angular app starts
```

**Interview Gold:** Mention this is all **runtime**, not build time. That's the key difference from traditional bundling.

---

### Q7: How did you integrate an Angular component into a React application?

**Answer:**

**Challenge:** React and Angular have different lifecycle models.

**Solution: Mount/Unmount Pattern**

**Angular Side (src/bootstrap.ts):**
```typescript
export function mount(element: HTMLElement) {
  bootstrapApplication(AppComponent, {
    providers: [/* ... */]
  });
}
```

**React Side (LoginPage.tsx):**
```tsx
const containerRef = useRef<HTMLDivElement>(null);

useEffect(() => {
  const { mount } = await import('mfeAuth/LoginComponent');
  mount(containerRef.current);
  
  return () => {
    // Cleanup: unmount Angular app
    containerRef.current.innerHTML = '';
  };
}, []);

return <div ref={containerRef} />;
```

**Key Points:**
1. **Ref Hook:** Creates DOM element for Angular to mount into
2. **Dynamic Import:** Loads Angular code asynchronously
3. **Mount Function:** Angular provides function to bootstrap itself
4. **Cleanup:** useEffect cleanup unmounts Angular when React unmounts

**Interview Bonus:** Mention that this pattern works for ANY framework (Vue, Svelte, etc.), not just Angular.

---

### Q8: How do you handle authentication state across micro-frontends?

**Answer:**

Our project uses **React Context + localStorage** pattern:

**1. Context API (Global State):**
```tsx
// AuthContext.tsx
const AuthContext = createContext<AuthContextType>();

<AuthProvider>
  <App />  {/* All children can access auth state */}
</AuthProvider>
```

**2. localStorage (Persistence):**
```typescript
// On Login:
localStorage.setItem('user', JSON.stringify(user));

// On App Init:
const storedUser = localStorage.getItem('user');
if (storedUser) setUser(JSON.parse(storedUser));

// On Logout:
localStorage.removeItem('user');
```

**3. Cross-MFE Communication:**
```
Angular MFE (Login) 
  → CustomEvent 
    → Shell (React) 
      → Updates AuthContext 
        → Saves to localStorage
```

**Why this approach:**
- ✅ Simple to implement
- ✅ Survives page refresh
- ✅ Works across different origins (if needed)
- ✅ No server state needed (can add JWT later)

**Production Considerations:**
- Use JWT tokens instead of plain username
- Implement token refresh logic
- Add expiration checks
- Consider HttpOnly cookies for security
- Use shared auth service/library

---

### Q9: Explain the route protection mechanism in your application.

**Answer:**

**Pattern: Higher Order Component (HOC) Pattern**

**Implementation:**
```tsx
// AuthGuard.tsx
const AuthGuard: React.FC<{ children: ReactNode }> = ({ children }) => {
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

**Flow:**
```
1. User navigates to /dashboard
2. Router renders <AuthGuard>
3. AuthGuard checks: isAuthenticated?
4. NO → <Navigate to="/login" replace />
5. YES → Renders children (<Layout>)
```

**Key Features:**
- `replace`: Prevents "back" button returning to protected route
- `useAuth()`: Centralized auth state
- Reusable: Wrap any route that needs protection

**Alternative Approaches:**
1. **Route-level guards:** Check in route config
2. **Middleware pattern:** Intercept navigation
3. **Component-level:** Each component checks auth

**Interview Tip:** Mention this is inspired by Angular's Route Guards pattern.

---

### Q10: How do you handle errors if a remote MFE fails to load?

**Answer:**

**Multi-layer Error Handling Strategy:**

**1. Try/Catch on Import:**
```tsx
try {
  const { mount } = await import('mfeAuth/LoginComponent');
  mount(containerRef.current);
} catch (error) {
  console.error('Failed to load Auth MFE:', error);
  // Show fallback UI
  containerRef.current.innerHTML = `
    <div class="error-container">
      <h2>⚠️ Authentication Unavailable</h2>
      <p>Please check if Auth MFE is running on port 3001</p>
    </div>
  `;
}
```

**2. State Management:**
```tsx
const [loadError, setLoadError] = useState<string | null>(null);

if (loadError) {
  return <ErrorBoundary error={loadError} />;
}
```

**3. React Error Boundary:**
```tsx
class MFEErrorBoundary extends React.Component {
  componentDidCatch(error, errorInfo) {
    if (error.message.includes('Module Federation')) {
      // Handle MFE loading errors
      this.setState({ 
        fallbackUI: <AlternativeComponent />
      });
    }
  }
}
```

**4. Network-level Checks:**
```tsx
// Check if remote is reachable
const isRemoteAvailable = async (url: string) => {
  try {
    const response = await fetch(url);
    return response.ok;
  } catch {
    return false;
  }
};

if (await isRemoteAvailable('http://localhost:3001/remoteEntry.js')) {
  // Load MFE
} else {
  // Show offline message
}
```

**Production Strategies:**
- **Retry Logic:** Attempt reload multiple times
- **Fallback Mode:** Use local copy if remote fails
- **Monitoring:** Log errors to service (Sentry, DataDog)
- **Health Checks:** Ping remotes before loading
- **Graceful Degradation:** Show reduced functionality

---

## 🏗️ Architecture & Design

### Q11: Why did you choose Module Federation over iframes or other micro-frontend approaches?

**Answer:**

| Approach | Pros | Cons | Use Case |
|----------|------|------|----------|
| **iframes** | Complete isolation, Easy to implement | No shared state, SEO issues, Performance overhead | Embedding third-party apps |
| **Module Federation** | Shared dependencies, Better performance, Framework agnostic | Setup complexity, Webpack required | Modern SPA micro-frontends |
| **Web Components** | Standard-based, Framework agnostic | Limited browser support, Complexity | Design systems, widgets |
| **Server-side** | SEO friendly, Simple architecture | Server dependency, Less dynamic | Content-heavy sites |

**Why Module Federation for our project:**

1. **Performance:**
   - Shared React instance (no duplicate code)
   - Lazy loading (load only what's needed)
   - Parallel requests (remotes load simultaneously)

2. **Developer Experience:**
   - Hot Module Replacement works
   - Can run locally with dev servers
   - TypeScript support out of the box

3. **Flexibility:**
   - Mix React and Angular easily
   - Independent deployments
   - Version management per MFE

4. **State Management:**
   - Can share context across boundaries (unlike iframes)
   - Access to full browser APIs
   - Real-time communication via events

**Interview Insight:** Mention that the choice depends on requirements. For embedding completely untrusted third-party content, iframes might be better.

---

### Q12: How would you structure teams around these micro-frontends?

**Answer:**

**Team Structure:**

```
┌─────────────────────────────────────────┐
│         Platform Team (1-2 people)       │
│  • Shell application                     │
│  • Module Federation config              │
│  • Shared libraries                      │
│  • CI/CD pipeline                        │
└─────────────────────────────────────────┘
                    │
        ┌───────────┴───────────┐
        │                       │
┌───────▼────────┐   ┌──────────▼────────┐
│  Auth Team     │   │  Dashboard Team   │
│  (2-3 people)  │   │  (3-4 people)     │
│                │   │                   │
│  • Login MFE   │   │  • Dashboard MFE  │
│  • Angular     │   │  • React          │
│  • Port 3001   │   │  • Port 3002      │
└────────────────┘   └───────────────────┘
```

**Responsibilities:**

**Platform Team:**
- Maintain Shell application
- Define MFE contracts and APIs
- Manage shared dependencies
- Set up deployment pipeline
- Monitor overall system health

**Feature Teams (Auth, Dashboard):**
- Full ownership of their MFE
- Choose their technology stack
- Independent deployment schedule
- Own testing and monitoring
- Expose components via Module Federation

**Communication:**
- **Weekly sync:** Platform + all teams
- **Contracts:** Document exposed modules and events
- **Versioning:** Semantic versioning for compatibility
- **Testing:** Integration tests run on every deploy

**Scaling:**
```
2-3 MFEs → 1 platform team + 2-3 feature teams
5-10 MFEs → 2-3 platform members + 5-10 feature teams
10+ MFEs → Dedicated infrastructure team
```

---

### Q13: How do you manage versioning and compatibility between the Shell and MFEs?

**Answer:**

**Versioning Strategy:**

**1. Semantic Versioning:**
```json
{
  "name": "@mfe-demo/mfe-auth",
  "version": "1.2.3",
  // Major.Minor.Patch
}
```

- **Major (1.x.x):** Breaking changes (change event contracts)
- **Minor (x.2.x):** New features (add new exposed modules)
- **Patch (x.x.3):** Bug fixes (no external impact)

**2. Version Matrix:**
```markdown
| Shell Version | Auth MFE   | Dashboard MFE | Notes                    |
|---------------|------------|---------------|--------------------------|
| 2.0.0         | 1.2.x      | 2.1.x        | Current production       |
| 2.1.0         | 1.3.x+     | 2.1.x+       | Supports new auth events |
```

**3. Runtime Version Checking:**
```typescript
// In MFE:
export const VERSION = '1.2.3';
export const REQUIRED_SHELL_VERSION = '^2.0.0';

// In Shell:
const checkCompatibility = async () => {
  const { VERSION, REQUIRED_SHELL_VERSION } = 
    await import('mfeAuth/metadata');
  
  if (!semver.satisfies(SHELL_VERSION, REQUIRED_SHELL_VERSION)) {
    throw new Error('Incompatible versions');
  }
};
```

**4. Backward Compatibility:**
```typescript
// Old way (v1.0):
window.dispatchEvent(new CustomEvent('login:success'));

// New way (v1.1) - maintain both:
window.dispatchEvent(new CustomEvent('login:success'));  // Old
window.dispatchEvent(new CustomEvent('mfe:login:success')); // New
```

**5. Feature Flags:**
```typescript
// Enable new features gradually
if (remoteSupportsFeature('advanced-auth')) {
  // Use new authentication flow
} else {
  // Fall back to old flow
}
```

**Production Best Practices:**
- Lock versions in package.json: `"mfe-auth": "1.2.3"` (not `^1.2.3`)
- Test all combinations before release
- Canary deployments (1% traffic first)
- Quick rollback strategy
- Monitor error rates after deploys

---

## 🐛 Debugging & Troubleshooting

### Q14: What would you do if you see "Shared module is not available for eager consumption"?

**Answer:**

**Error Meaning:**
Module Federation tried to use a shared module before it was initialized.

**Root Cause:**
You're importing a shared module **synchronously** in your entry file.

**Example of Problem:**
```tsx
// index.tsx - ❌ WRONG
import React from 'react';  // Synchronous import
import App from './App';
```

**Solution: Async Boundary**
```tsx
// index.tsx - ✅ CORRECT
import('./bootstrap');  // Async import

// bootstrap.tsx
import React from 'react';
import App from './App';
// ... rest of code
```

**Why it works:**
```
1. index.tsx loads (no shared modules yet)
2. import('./bootstrap') creates async boundary
3. Module Federation initializes shared modules
4. bootstrap.tsx loads (shared modules available)
```

**Interview Add-on:** Mention you can also use `eager: true` in shared config, but it disables optimization:
```javascript
shared: {
  react: { 
    singleton: true,
    eager: true  // Loads immediately, no async needed
  }
}
```

---

### Q15: A micro-frontend works in development but fails in production. How do you debug?

**Answer:**

**Systematic Debugging Approach:**

**1. Check Network Tab:**
```
Look for:
• Failed requests to remoteEntry.js (404, 500)
• CORS errors
• Wrong URLs (hardcoded localhost)
```

**2. Verify Environment Variables:**
```javascript
// Development:
remotes: {
  mfeAuth: 'mfeAuth@http://localhost:3001/remoteEntry.js'
}

// Production:
remotes: {
  mfeAuth: `mfeAuth@${process.env.AUTH_MFE_URL}/remoteEntry.js`
}

// Check: Is AUTH_MFE_URL set correctly?
```

**3. Module Federation Debugging:**
```javascript
// Add to webpack config:
optimization: {
  moduleIds: 'named',
  chunkIds: 'named'
}

// Enables readable names in network tab
```

**4. Console Logging:**
```tsx
const loadAuthMFE = async () => {
  console.log('Attempting to load:', 'mfeAuth/LoginComponent');
  console.log('Expected URL:', 'http://localhost:3001/remoteEntry.js');
  
  try {
    const module = await import('mfeAuth/LoginComponent');
    console.log('Loaded successfully:', module);
  } catch (error) {
    console.error('Load failed:', error);
    console.error('Error stack:', error.stack);
  }
};
```

**5. Check Build Output:**
```bash
# Does remoteEntry.js exist?
ls -la dist/remoteEntry.js

# Is it accessible?
curl https://production-url.com/remoteEntry.js
```

**6. Version Mismatches:**
```javascript
// Check if shared versions match:
// Shell: react@18.2.0
// MFE:   react@18.1.0
// Can cause "Module not found" in production
```

**7. Publicpath Issues:**
```javascript
// webpack.config.js
output: {
  publicPath: 'auto'  // Let Module Federation figure it out
  // OR
  publicPath: 'https://cdn.example.com/'  // Explicit CDN
}
```

**Production Monitoring:**
- Set up error tracking (Sentry)
- Log all MFE load failures
- Monitor remoteEntry.js uptime
- Alert on 404s to remote URLs

---

### Q16: How would you debug cross-framework communication issues?

**Answer:**

**Common Scenarios:**

**1. Event Not Being Received:**

**Check Event Listener Registration:**
```tsx
// ✅ Correct:
useEffect(() => {
  const handler = (event) => console.log('Received:', event);
  window.addEventListener('mfe:login:success', handler);
  
  return () => window.removeEventListener('mfe:login:success', handler);
}, []);

// ❌ Wrong:
window.addEventListener('mfe:login:success', handleLogin);
// Missing cleanup, may register multiple times
```

**Debug with Browser DevTools:**
```javascript
// In Console, test if event fires:
window.addEventListener('mfe:login:success', (e) => {
  console.log('Event received:', e.detail);
});

// Manually dispatch to test:
window.dispatchEvent(
  new CustomEvent('mfe:login:success', { 
    detail: { username: 'test' } 
  })
);
```

**2. Event Fired Before Listener Registered:**

```
Timeline:
1. Angular mounts (fast)
2. User logs in immediately
3. Event fired
4. React listener registered (too late) ❌
```

**Solution: Poll or State Check:**
```tsx
useEffect(() => {
  // Check if login already happened
  const wasLoggedIn = sessionStorage.getItem('login_happened');
  if (wasLoggedIn) {
    handleLogin(JSON.parse(wasLoggedIn));
  }
  
  window.addEventListener('mfe:login:success', handler);
}, []);
```

**3. Type Mismatches:**

```typescript
// Define shared types in a separate package:
// @mfe-demo/types/events.ts
export interface LoginSuccessEvent {
  username: string;
  timestamp: number;
}

// Sender (Angular):
window.dispatchEvent(
  new CustomEvent<LoginSuccessEvent>('mfe:login:success', {
    detail: { username: 'admin', timestamp: Date.now() }
  })
);

// Receiver (React):
const handler = (event: CustomEvent<LoginSuccessEvent>) => {
  const { username, timestamp } = event.detail; // Type-safe!
};
```

**4. Debugging Tools:**

```javascript
// Global event logger:
const originalDispatchEvent = window.dispatchEvent;
window.dispatchEvent = function(event) {
  console.log('Event dispatched:', event.type, event);
  return originalDispatchEvent.call(this, event);
};

// Listen to ALL events:
window.addEventListener('*', (event) => {
  console.log('Any event:', event.type);
});
```

---

## 🚀 Advanced Scenarios

### Q17: How would you implement server-side rendering (SSR) with Module Federation?

**Answer:**

**Challenge:**
Module Federation is designed for browsers. SSR happens on Node.js server.

**Approaches:**

**1. Hybrid Approach (Recommended):**
```
Server-side:
- Render Shell only (without remotes)
- Include placeholder divs for MFEs

Client-side:
- Hydrate Shell
- Load remotes dynamically
- Mount MFEs in placeholders
```

**Implementation:**
```tsx
// server.tsx
const html = renderToString(
  <ShellLayout>
    <div id="auth-mfe-placeholder" />
    <div id="dashboard-mfe-placeholder" />
  </ShellLayout>
);

// Client hydration:
hydrate(<Shell />, document.getElementById('root'));

// Then load remotes:
const { mount } = await import('mfeAuth/LoginComponent');
mount(document.getElementById('auth-mfe-placeholder'));
```

**2. Module Federation with Node.js:**

```javascript
// webpack.server.config.js
target: 'async-node',  // Instead of 'web'

new ModuleFederationPlugin({
  name: 'server',
  library: { type: 'commonjs-module' },
  remotes: {
    mfeAuth: 'mfeAuth@http://ssr-server:3001/server/remoteEntry.js'
  }
})
```

**3. Next.js + Module Federation:**

```javascript
// next.config.js
const { NextFederationPlugin } = require('@module-federation/nextjs-mf');

module.exports = {
  webpack: (config) => {
    config.plugins.push(
      new NextFederationPlugin({
        name: 'shell',
        remotes: {
          mfeAuth: 'mfeAuth@http://localhost:3001/remoteEntry.js'
        }
      })
    );
    return config;
  }
};
```

**Challenges:**
- RemoteEntry.js not available during SSR
- Dynamic imports need special handling
- Shared modules must work in Node.js
- SEO considerations

**Best Practice:**
- SSR for Shell only
- Client-side render for MFEs
- Use progressive enhancement

---

### Q18: How would you handle authentication with JWT tokens across MFEs?

**Answer:**

**Architecture:**

```
┌──────────────────────────────────────────┐
│  Shell (Auth State Manager)              │
│  • Stores JWT in memory / httpOnly cookie│
│  • Refreshes tokens                      │
│  • Provides auth headers to MFEs         │
└────────┬──────────────────────┬──────────┘
         │                      │
    ┌────▼────┐           ┌─────▼────┐
    │Auth MFE │           │Dashboard │
    │(Login)  │           │   MFE    │
    └─────────┘           └──────────┘
```

**Implementation:**

**1. Authentication Service:**
```typescript
// shared/services/AuthService.ts
class AuthService {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  
  async login(username: string, password: string) {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    
    const { accessToken, refreshToken } = await response.json();
    
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    
    // Optional: Store refresh token in httpOnly cookie
    document.cookie = `refreshToken=${refreshToken}; Secure; HttpOnly; SameSite=Strict`;
    
    return { accessToken };
  }
  
  getAccessToken() {
    return this.accessToken;
  }
  
  async refreshAccessToken() {
    const response = await fetch('/api/auth/refresh', {
      method: 'POST',
      credentials: 'include' // Sends httpOnly cookie
    });
    
    const { accessToken } = await response.json();
    this.accessToken = accessToken;
    return accessToken;
  }
  
  logout() {
    this.accessToken = null;
    this.refreshToken = null;
    document.cookie = 'refreshToken=; Max-Age=0';
  }
}

export const authService = new AuthService();
```

**2. Axios Interceptor:**
```typescript
// shared/services/httpClient.ts
import axios from 'axios';
import { authService } from './AuthService';

const httpClient = axios.create();

// Add token to all requests
httpClient.interceptors.request.use((config) => {
  const token = authService.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Refresh token on 401
httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      try {
        await authService.refreshAccessToken();
        // Retry original request
        return httpClient.request(error.config);
      } catch {
        // Refresh failed, logout
        authService.logout();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default httpClient;
```

**3. Share via Module Federation:**
```javascript
// Shell webpack.config.js
new ModuleFederationPlugin({
  name: 'shell',
  exposes: {
    './AuthService': './shared/services/AuthService',
    './httpClient': './shared/services/httpClient'
  },
  shared: ['axios']
});

// Usage in MFE:
const { authService } = await import('shell/AuthService');
const { httpClient } = await import('shell/httpClient');

// Now all API calls automatically include JWT
const data = await httpClient.get('/api/dashboard/stats');
```

**4. Security Best Practices:**
- Store access token in memory (not localStorage)
- Use httpOnly cookies for refresh token
- Implement token rotation
- Short expiry for access tokens (15 min)
- Long expiry for refresh tokens (7 days)
- Clear tokens on logout
- Validate tokens on backend

---

### Q19: How would you test a Module Federation application?

**Answer:**

**Testing Strategy:**

**1. Unit Tests (Each MFE independently):**
```typescript
// mfe-auth/src/login.component.spec.ts
describe('LoginComponent', () => {
  it('should emit login event on successful login', () => {
    const spy = jest.spyOn(window, 'dispatchEvent');
    
    component.username = 'admin';
    component.password = 'password';
    component.onLogin();
    
    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'mfe:login:success',
        detail: { username: 'admin' }
      })
    );
  });
});
```

**2. Mocking Remote Modules:**
```typescript
// shell/__mocks__/mfeAuth.ts
export const mount = jest.fn((element: HTMLElement) => {
  element.innerHTML = '<div>Mocked Login Component</div>';
});

// shell/LoginPage.test.tsx
jest.mock('mfeAuth/LoginComponent', () => ({
  mount: require('../__mocks__/mfeAuth').mount
}));

test('loads auth MFE', async () => {
  render(<LoginPage />);
  await waitFor(() => {
    expect(screen.getByText('Mocked Login Component')).toBeInTheDocument();
  });
});
```

**3. Integration Tests (Shell + MFEs):**
```typescript
// e2e/login-flow.test.ts
import { test, expect } from '@playwright/test';

test('complete login flow', async ({ page }) => {
  // Start all MFEs
  // Shell: localhost:3000
  // Auth: localhost:3001
  // Dashboard: localhost:3002
  
  await page.goto('http://localhost:3000');
  
  // Should redirect to login
  await expect(page).toHaveURL('/login');
  
  // Angular MFE should load
  await page.waitForSelector('[data-testid="auth-mfe"]');
  
  // Fill login form
  await page.fill('[name="username"]', 'admin');
  await page.fill('[name="password"]', 'password');
  await page.click('[type="submit"]');
  
  // Should navigate to dashboard
  await expect(page).toHaveURL('/dashboard');
  
  // Dashboard MFE should load
  await page.waitForSelector('[data-testid="dashboard-mfe"]');
  
  // Check user is logged in
  await expect(page.locator('.user-info')).toContainText('admin');
});
```

**4. Contract Testing (Pact):**
```typescript
// Verify MFE exposes expected modules
describe('Auth MFE Contract', () => {
  it('should expose LoginComponent', async () => {
    const manifest = await fetch('http://localhost:3001/remoteEntry.js');
    const content = await manifest.text();
    
    expect(content).toContain('./LoginComponent');
  });
  
  it('should emit expected events', () => {
    // Define event contract
    const expectedEvent = {
      type: 'mfe:login:success',
      detail: {
        username: expect.any(String)
      }
    };
    
    // Verify MFE emits matching event
  });
});
```

**5. Module Federation Specific Tests:**
```typescript
// Check remoteEntry.js is accessible
test('remoteEntry.js is reachable', async () => {
  const response = await fetch('http://localhost:3001/remoteEntry.js');
  expect(response.status).toBe(200);
});

// Check shared dependencies
test('shared React version matches', () => {
  const shellReact = require('react').version;
  const mfeReact = require('mfeAuth/node_modules/react').version;
  expect(shellReact).toBe(mfeReact);
});
```

**6. CI/CD Pipeline:**
```yaml
# .github/workflows/test.yml
name: Test Module Federation

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      # 1. Unit tests (parallel)
      - run: npm test --workspace=shell
      - run: npm test --workspace=mfe-auth
      - run: npm test --workspace=mfe-dashboard
      
      # 2. Build all MFEs
      - run: npm run build:all
      
      # 3. Start all servers
      - run: |
          npm start --workspace=mfe-auth &
          npm start --workspace=mfe-dashboard &
          npm start --workspace=shell &
      
      # 4. Wait for healthy
      - run: npx wait-on http://localhost:3000 http://localhost:3001 http://localhost:3002
      
      # 5. E2E tests
      - run: npm run test:e2e
```

---

### Q20: How would you implement a shared component library with Module Federation?

**Answer:**

**Architecture:**

```
┌─────────────────────────────────┐
│   Design System (Remote)         │
│   Port 3010                      │
│   Exposes: Button, Input, Modal  │
└────────┬────────────────────────┘
         │
         │ consumed by all MFEs
         │
    ┌────┴────┬────────┬────────┐
    │         │        │        │
  Shell   Auth MFE  Dashboard  Reports
         (3001)      (3002)    (3003)
```

**Implementation:**

**1. Design System Package:**
```javascript
// packages/design-system/webpack.config.js
new ModuleFederationPlugin({
  name: 'designSystem',
  filename: 'remoteEntry.js',
  exposes: {
    './Button': './src/components/Button',
    './Input': './src/components/Input',
    './Modal': './src/components/Modal',
    './Theme': './src/theme'
  },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true }
  }
})
```

**2. Consuming in MFEs:**
```javascript
// Shell webpack.config.js
remotes: {
  designSystem: 'designSystem@http://localhost:3010/remoteEntry.js',
  mfeAuth: 'mfeAuth@http://localhost:3001/remoteEntry.js'
}

// Auth MFE webpack.config.js
remotes: {
  designSystem: 'designSystem@http://localhost:3010/remoteEntry.js'
}
```

**3. Usage:**
```tsx
// In any MFE
import { Button } from 'designSystem/Button';
import { Modal } from 'designSystem/Modal';

const MyComponent = () => {
  return (
    <Modal>
      <Button variant="primary">Click Me</Button>
    </Modal>
  );
};
```

**4. Shared Theme:**
```tsx
// packages/design-system/src/theme/index.ts
export const theme = {
  colors: {
    primary: '#007bff',
    secondary: '#6c757d'
  },
  spacing: {
    sm: '8px',
    md: '16px',
    lg: '24px'
  }
};

// Usage in MFE:
import { theme } from 'designSystem/Theme';
```

**Benefits:**
- ✅ Single source of truth
- ✅ Consistent UI across all MFEs
- ✅ Update once, reflects everywhere
- ✅ No duplicate component code
- ✅ Theme changes without rebuilds

**Versioning:**
```javascript
// designSystem v1.0.0 → v2.0.0 (breaking changes)
// Use multiple versions simultaneously:

remotes: {
  designSystemV1: 'designSystem@http://cdn.com/v1/remoteEntry.js',
  designSystemV2: 'designSystem@http://cdn.com/v2/remoteEntry.js'
}

// Migrate gradually:
import { Button as ButtonV1 } from 'designSystemV1/Button';
import { Button as ButtonV2 } from 'designSystemV2/Button';
```

---

## 💼 Real-World Experience Questions

### Q21: Tell me about a challenge you faced with Module Federation and how you solved it.

**Example Answer:**

**Challenge: Development vs Production URLs**

"In development, we hardcoded remote URLs like `http://localhost:3001`, but in production, MFEs were deployed to different subdomains. The app worked locally but broke in production.

**Solution:**
1. Created environment-aware remote loading:

```typescript
const getRemoteUrl = (remoteName: string) => {
  const urls = {
    development: {
      mfeAuth: 'http://localhost:3001/remoteEntry.js',
      mfeDashboard: 'http://localhost:3002/remoteEntry.js'
    },
    production: {
      mfeAuth: 'https://auth.example.com/remoteEntry.js',
      mfeDashboard: 'https://dashboard.example.com/remoteEntry.js'
    }
  };
  
  return urls[process.env.NODE_ENV][remoteName];
};
```

2. Implemented runtime configuration:

```javascript
// Fetch config before app starts
fetch('/config.json')
  .then(res => res.json())
  .then(config => {
    window.__REMOTE_URLS__ = config.remotes;
    import('./bootstrap'); // Now start app
  });
```

3. Result:
- Same code works in all environments
- Easy to change URLs without rebuilds
- Can update config.json without redeployment

**Learning:** Always plan for different environments from day one."

---

### Q22: How do you handle rollbacks of micro-frontends?

**Example Answer:**

**Rollback Strategy:**

"We implemented a versioned deployment approach:

**1. Deploy with Versions:**
```
CDN Structure:
/mfe-auth/
  /v1.2.3/remoteEntry.js
  /v1.2.2/remoteEntry.js
  /latest/remoteEntry.js  → symlink to v1.2.3
```

**2. Shell Configuration:**
```javascript
// Production config.json
{
  "remotes": {
    "mfeAuth": "https://cdn.com/mfe-auth/v1.2.3/remoteEntry.js"
  }
}
```

**3. Rollback Process:**
```bash
# Incident detected
1. Update config.json to previous version:
   mfeAuth: v1.2.3 → v1.2.2

2. Invalidate CDN cache

3. Users get old version immediately (no rebuild)
```

**4. Automated Health Checks:**
```typescript
const healthCheck = async () => {
  try {
    await fetch('https://cdn.com/mfe-auth/v1.2.3/remoteEntry.js');
    return 'healthy';
  } catch {
    // Auto-rollback triggered
    await updateConfig({ mfeAuth: 'v1.2.2' });
  }
};
```

**Result:**
- Rollback in < 1 minute
- No Shell rebuild needed
- Only affected MFE changes
- Other MFEs unaffected"

---

### Q23: What metrics do you track for Module Federation apps?

**Answer:**

**Key Metrics:**

**1. Loading Performance:**
```typescript
// Track remote load times
const startTime = performance.now();
await import('mfeAuth/LoginComponent');
const loadTime = performance.now() - startTime;

analytics.track('mfe_load_time', {
  mfe: 'auth',
  duration: loadTime,
  success: true
});
```

**2. Error Rates:**
```typescript
// Track load failures
try {
  await import('mfeDashboard/Widget');
} catch (error) {
  analytics.track('mfe_load_error', {
    mfe: 'dashboard',
    error: error.message,
    url: 'http://localhost:3002/remoteEntry.js'
  });
}
```

**3. Bundle Sizes:**
```bash
# webpack-bundle-analyzer
npm run build -- --analyze

# Track over time:
- remoteEntry.js size
- Shared chunk sizes
- Total payload per MFE
```

**4. User Journey:**
```typescript
// Track cross-MFE flows
analytics.track('user_journey', {
  path: 'Shell → Auth MFE → Dashboard MFE',
  duration: totalTime,
  success: true
});
```

**5. Shared Module Usage:**
```javascript
// Which MFEs use which shared modules?
{
  react: ['shell', 'dashboard', 'reports'],
  axios: ['dashboard', 'reports'],
  'date-fns': ['reports']
}
```

**Dashboard Alerts:**
- remoteEntry.js 404 rate > 1%
- MFE load time > 3 seconds
- Shared module version conflicts
- Memory leaks (MFE not unmounting)

---

**Congratulations! You're now prepared for Module Federation interviews! 🎉**

**Key Takeaways:**
1. Understand the "why" behind Module Federation
2. Know runtime vs build-time sharing
3. Be ready to discuss tradeoffs
4. Have real debugging examples ready
5. Think about production concerns
6. Explain with analogies and diagrams
