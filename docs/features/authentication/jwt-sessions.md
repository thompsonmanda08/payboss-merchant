# JWT Sessions

The PayBoss Merchant Portal uses a sophisticated JWT-based authentication system with multiple session types to provide secure, stateless authentication while maintaining user context across the application.

## Overview

The authentication system implements:
- **JWT-Based Authentication** - Stateless token-based authentication
- **Multi-Session Architecture** - Three distinct session types for different contexts
- **Automatic Token Refresh** - Seamless token renewal
- **HTTP-Only Cookies** - Secure token storage
- **Screen Lock Protection** - Idle timeout security

## Session Architecture

### Session Types

The application manages three types of sessions:

#### 1. Auth Session (`AuthSession`)
Primary authentication session containing access tokens and security state.

```typescript
export type AuthSession = JWTPayload & {
  accessToken: string;
  refreshToken?: string;
  screenLocked?: boolean;
  exp?: number; // Token expiration
  iat?: number; // Issued at
  [x: string]: any;
};
```

**Purpose**: 
- JWT token storage
- Session expiration tracking
- Screen lock state management

**Duration**: 1 hour (with automatic refresh)

#### 2. User Session (`UserSession`)
Contains user-specific information and merchant context.

```typescript
export type UserSession = {
  user: Partial<User> | null;
  merchantID: string;
  userPermissions: object[];
  kyc: any; // KYC status and documents
  [x: string]: unknown;
};
```

**Purpose**:
- User profile information
- Merchant association
- Permission management
- KYC status tracking

#### 3. Workspace Session (`WorkspaceSession`)
Manages multi-tenant workspace context and permissions.

```typescript
export type WorkspaceSession = {
  workspaceType: string | null;
  workspaces: any[];
  workspaceIDs: string[];
  activeWorkspace?: Workspace | null;
  workspacePermissions?: any;
  [x: string]: any;
};
```

**Purpose**:
- Multi-tenant workspace management
- Active workspace tracking
- Workspace-specific permissions
- Context switching

## Session Management Functions

### Session Creation

#### `createAuthSession(accessToken: string)`
Creates the primary authentication session with JWT token.

```typescript
export async function createAuthSession(accessToken: string) {
  const session: AuthSession = {
    accessToken,
    screenLocked: false,
  };

  const encryptedSession = await encrypt(session);
  
  cookies().set(AUTH_SESSION_NAME, encryptedSession, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60, // 1 hour
    path: '/',
  });
}
```

#### `createUserSession(session: UserSession)`
Establishes user context and merchant association.

```typescript
export async function createUserSession(session: UserSession) {
  const encryptedSession = await encrypt(session);
  
  cookies().set(USER_SESSION_NAME, encryptedSession, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60, // 1 hour
    path: '/',
  });
}
```

#### `createWorkspaceSession(session: WorkspaceSession)`
Sets up workspace context for multi-tenant operations.

```typescript
export async function createWorkspaceSession(session: WorkspaceSession) {
  const encryptedSession = await encrypt(session);
  
  cookies().set(WORKSPACE_SESSION_NAME, encryptedSession, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60, // 1 hour
    path: '/',
  });
}
```

### Session Retrieval

#### `getServerSession()`
Retrieves and validates the auth session server-side.

```typescript
export async function getServerSession(): Promise<AuthSession | null> {
  const encryptedSession = cookies().get(AUTH_SESSION_NAME)?.value;
  
  if (!encryptedSession) return null;
  
  try {
    const session = await decrypt(encryptedSession);
    
    // Validate token expiration
    if (session.exp && Date.now() >= session.exp * 1000) {
      await deleteSession();
      return null;
    }
    
    return session as AuthSession;
  } catch (error) {
    console.error('Session validation failed:', error);
    return null;
  }
}
```

#### `getUserSession()`
Retrieves user context and merchant information.

```typescript
export async function getUserSession(): Promise<UserSession | null> {
  const encryptedSession = cookies().get(USER_SESSION_NAME)?.value;
  
  if (!encryptedSession) return null;
  
  try {
    return await decrypt(encryptedSession) as UserSession;
  } catch (error) {
    console.error('User session retrieval failed:', error);
    return null;
  }
}
```

#### `getWorkspaceSession()`
Retrieves workspace context and permissions.

```typescript
export async function getWorkspaceSession(): Promise<WorkspaceSession | null> {
  const encryptedSession = cookies().get(WORKSPACE_SESSION_NAME)?.value;
  
  if (!encryptedSession) return null;
  
  try {
    return await decrypt(encryptedSession) as WorkspaceSession;
  } catch (error) {
    console.error('Workspace session retrieval failed:', error);
    return null;
  }
}
```

### Session Updates

#### `updateAuthSession(fields: Partial<AuthSession>)`
Updates specific fields in the auth session.

```typescript
export async function updateAuthSession(fields: Partial<AuthSession>) {
  const currentSession = await getServerSession();
  
  if (!currentSession) {
    throw new Error('No active session to update');
  }
  
  const updatedSession = { ...currentSession, ...fields };
  await createAuthSession(updatedSession.accessToken);
}
```

### Session Validation

#### `verifySession()`
Comprehensive session validation including token verification.

```typescript
export async function verifySession(): Promise<boolean> {
  try {
    const authSession = await getServerSession();
    
    if (!authSession?.accessToken) {
      return false;
    }
    
    // Verify JWT token
    const { payload } = await jwtVerify(
      authSession.accessToken, 
      new TextEncoder().encode(process.env.AUTH_SECRET!)
    );
    
    // Check expiration
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      await deleteSession();
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Session verification failed:', error);
    await deleteSession();
    return false;
  }
}
```

## Authentication Flow

### Login Process

```mermaid
sequenceDiagram
    participant U as User
    participant C as Client
    participant SA as Server Action
    participant API as PayBoss API
    participant S as Session Store
    
    U->>C: Enter credentials
    C->>SA: authenticateUser(credentials)
    SA->>API: POST /merchant/user/authentication
    API-->>SA: JWT token + user data
    SA->>S: createAuthSession(token)
    SA->>S: createUserSession(userData)
    SA-->>C: Authentication success
    C->>C: Redirect to workspaces
```

### Workspace Initialization

```mermaid
sequenceDiagram
    participant C as Client
    participant SA as Server Action
    participant API as PayBoss API
    participant S as Session Store
    
    C->>SA: initializeWorkspace(workspaceID)
    SA->>API: GET /workspace/{id}/details
    API-->>SA: Workspace data + permissions
    SA->>S: createWorkspaceSession(workspaceData)
    SA-->>C: Workspace initialized
    C->>C: Redirect to dashboard
```

### Session Refresh

```mermaid
sequenceDiagram
    participant MW as Middleware
    participant S as Session Store
    participant API as PayBoss API
    
    MW->>S: verifySession()
    S->>S: Check token expiration
    alt Token expired
        S->>API: POST /refresh-token
        API-->>S: New JWT token
        S->>S: updateAuthSession(newToken)
    else Token valid
        S-->>MW: Session valid
    end
```

## Security Features

### Token Encryption
Sessions are encrypted using AES-256-GCM encryption before storage:

```typescript
// Encryption utility
async function encrypt(payload: any): Promise<string> {
  const secret = process.env.AUTH_SECRET!;
  const jwt = await new EncryptJWT(payload)
    .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
    .setIssuedAt()
    .setExpirationTime('1h')
    .encrypt(new TextEncoder().encode(secret));
    
  return jwt;
}

async function decrypt(encryptedJWT: string): Promise<any> {
  const secret = process.env.AUTH_SECRET!;
  const { payload } = await jwtDecrypt(
    encryptedJWT,
    new TextEncoder().encode(secret)
  );
  
  return payload;
}
```

### Cookie Security
Cookies are configured with security best practices:

```typescript
const cookieOptions = {
  httpOnly: true,              // Prevent XSS attacks
  secure: NODE_ENV === 'production', // HTTPS only in production
  sameSite: 'lax' as const,   // CSRF protection
  maxAge: 60 * 60,            // 1 hour expiration
  path: '/',                  // Available site-wide
};
```

### Screen Lock Protection
Automatic session locking on idle timeout:

```typescript
// Server action for screen lock
export async function lockScreenOnUserIdle(state: boolean): Promise<APIResponse> {
  try {
    await updateAuthSession({ screenLocked: state });
    
    return successResponse(
      { screenLocked: state }, 
      state ? 'Screen locked' : 'Screen unlocked'
    );
  } catch (error) {
    return handleError(error, 'PUT | SCREEN_LOCK', 'session/screen-lock');
  }
}
```

## Client-Side Session Management

### Auth Store Integration

```typescript
// Zustand auth store
const useAuthStore = create<AuthStoreType>((set, get) => ({
  isLoading: false,
  businessInfo: initialBusinessInfo,
  
  // Logout with session cleanup
  handleUserLogOut: async () => {
    try {
      const response = await fetch('/api/logout');
      if (response.ok) {
        get().resetAuthData();
        window.location.href = '/login';
      }
    } catch (error) {
      console.error('Logout failed:', error);
    }
  },
  
  // Reset auth data
  resetAuthData: () => set({
    isLoading: false,
    businessInfo: initialBusinessInfo,
    // ... reset other auth fields
  }),
}));
```

### Session Monitoring Hook

```typescript
// Custom hook for session monitoring
export const useSessionMonitor = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch('/api/session/verify');
        const { valid } = await response.json();
        setIsAuthenticated(valid);
      } catch (error) {
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };
    
    checkSession();
    
    // Check every 5 minutes
    const interval = setInterval(checkSession, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);
  
  return { isAuthenticated, isLoading };
};
```

## Route Protection

### Middleware Implementation

```typescript
// middleware.ts - Session-based route protection
export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  
  // Skip validation for public routes
  if (PUBLIC_ROUTES.includes(pathname)) {
    return NextResponse.next();
  }
  
  // Verify session
  const isValidSession = await verifySession();
  
  if (!isValidSession) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }
  
  // Workspace validation for dashboard routes
  if (pathname.startsWith('/dashboard/')) {
    const workspaceID = pathname.split('/')[2];
    const workspaceSession = await getWorkspaceSession();
    
    if (!workspaceSession?.workspaceIDs.includes(workspaceID)) {
      const workspacesUrl = new URL('/workspaces', request.url);
      return NextResponse.redirect(workspacesUrl);
    }
  }
  
  return NextResponse.next();
}
```

## Error Handling

### Session Errors

```typescript
// Common session error patterns
export class SessionError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'SessionError';
  }
}

// Error handling in server actions
export async function handleSessionError(error: any): Promise<APIResponse> {
  if (error.code === 'JWTExpired') {
    return errorResponse('Session expired. Please log in again.', 401);
  }
  
  if (error.code === 'InvalidToken') {
    return errorResponse('Invalid authentication token.', 401);
  }
  
  return errorResponse('Authentication failed.', 500);
}
```

## Testing

### Session Testing Utilities

```typescript
// Test helpers for session management
export const createTestSession = async (overrides?: Partial<AuthSession>) => {
  const defaultSession: AuthSession = {
    accessToken: 'test-token',
    screenLocked: false,
    exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
    ...overrides
  };
  
  await createAuthSession(defaultSession.accessToken);
  return defaultSession;
};

// Mock session for testing
export const mockAuthSession = (overrides?: Partial<AuthSession>) => {
  jest.spyOn(require('@/lib/session'), 'getServerSession')
    .mockResolvedValue({
      accessToken: 'mock-token',
      screenLocked: false,
      ...overrides
    });
};
```

### Unit Tests

```typescript
describe('Session Management', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create auth session with encrypted cookie', async () => {
    await createAuthSession('test-token');
    
    expect(cookies().set).toHaveBeenCalledWith(
      AUTH_SESSION_NAME,
      expect.any(String),
      expect.objectContaining({
        httpOnly: true,
        secure: false, // test environment
        sameSite: 'lax',
        maxAge: 3600
      })
    );
  });

  it('should verify session successfully', async () => {
    mockAuthSession({ accessToken: 'valid-token' });
    
    const isValid = await verifySession();
    expect(isValid).toBe(true);
  });

  it('should handle expired session', async () => {
    mockAuthSession({ 
      accessToken: 'expired-token',
      exp: Math.floor(Date.now() / 1000) - 3600 // 1 hour ago
    });
    
    const isValid = await verifySession();
    expect(isValid).toBe(false);
  });
});
```

## Performance Considerations

### Session Caching
- **Memory Caching** - Cache frequently accessed session data
- **Cookie Optimization** - Minimize cookie size for performance
- **Lazy Loading** - Load workspace sessions only when needed

### Token Refresh Strategy
- **Proactive Refresh** - Refresh tokens before expiration
- **Background Refresh** - Non-blocking token renewal
- **Fallback Handling** - Graceful handling of refresh failures

## Troubleshooting

### Common Session Issues

**Session Not Found**
```
Error: No active session found
```
Solution: User needs to log in again. Check if session expired.

**Invalid JWT Token**
```
Error: JsonWebTokenError: invalid signature
```
Solution: Verify `AUTH_SECRET` environment variable matches backend.

**Screen Lock Not Working**
```
Screen lock not triggered on idle
```
Solution: Check idle timeout configuration and screen lock server action.

## Related Documentation

- [Authentication Actions](../../api/server-actions.md#authentication-actions) - Authentication server actions
- [KYC Process](./kyc-process.md) - Know Your Customer workflow
- [Security Features](./security.md) - Additional security measures
- [Middleware](../../architecture/middleware.md) - Route protection implementation