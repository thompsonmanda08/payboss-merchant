# Server Actions

Server Actions are the backbone of the PayBoss Merchant Portal, providing a clean separation between business logic and UI components. Built on Next.js 15's server actions, they handle authentication, data processing, and external API integration.

## Overview

The application organizes server actions by functional domain in the `src/app/_actions/` directory:

- **Authentication & KYC** - User authentication, merchant onboarding, and compliance
- **Workspace Management** - Multi-tenant operations and configuration
- **Transaction Processing** - Payment operations and bulk transactions
- **User Management** - User lifecycle and permission management
- **Reporting & Analytics** - Data export and business intelligence
- **File Operations** - Document upload and storage
- **Configuration** - System settings and integration management

## Architecture Pattern

### Standard Server Action Structure

All server actions follow a consistent pattern for error handling, authentication, and response formatting:

```typescript
'use server';

export async function actionName(
  payload: PayloadType
): Promise<APIResponse<ResponseType>> {
  try {
    // 1. Session validation (if required)
    const session = await getServerSession();
    if (!session?.accessToken) {
      return errorResponse('Authentication required', 401);
    }

    // 2. Input validation
    if (!payload.requiredField) {
      return errorResponse('Required field missing', 400);
    }

    // 3. Business logic execution
    const response = await authenticatedApiClient({
      url: 'api/endpoint',
      method: 'POST',
      data: payload
    });

    // 4. Success response
    return successResponse(response.data, 'Operation successful');
  } catch (error) {
    // 5. Error handling
    return handleError(error, 'POST | ACTION_NAME', 'api/endpoint');
  }
}
```

### Error Handling Pattern

```typescript
// Standardized error handling utility
export function handleError(
  error: any, 
  action: string, 
  endpoint: string
): APIResponse {
  console.error(`${action} Error:`, error);

  // API error with response
  if (error.response) {
    return {
      success: false,
      message: error.response.data?.error || error.response.data?.message || 'API Error',
      data: error.response.data,
      status: error.response.status,
    };
  }

  // Network or server error
  return {
    success: false,
    message: error.message || 'Server Error',
    data: null,
    status: 500,
  };
}
```

## Authentication Actions

File: `src/app/_actions/auth-actions.ts`

### Core Authentication Functions

#### `authenticateUser(credentials: LoginPayload)`
Handles user login with JWT token creation and session management.

```typescript
export async function authenticateUser(
  credentials: LoginPayload
): Promise<APIResponse> {
  try {
    const res = await apiClient.post('merchant/user/authentication', credentials);
    const accessToken = res.data?.token;
    
    if (!accessToken) {
      return errorResponse('Authentication failed - no token received');
    }
    
    // Create auth session
    await createAuthSession(accessToken);
    
    return successResponse({ accessToken }, res.data?.message);
  } catch (error) {
    return handleError(error, 'POST | LOGIN', 'merchant/user/authentication');
  }
}
```

#### `validateTPIN(tpin: string)`
Validates Tax Identification Number for merchant onboarding.

```typescript
export async function validateTPIN(tpin: string): Promise<APIResponse> {
  try {
    const res = await apiClient.post('merchant/validate-tpin', { tpin });
    
    return successResponse(res.data, 'TPIN validated successfully');
  } catch (error) {
    return handleError(error, 'POST | VALIDATE_TPIN', 'merchant/validate-tpin');
  }
}
```

#### `createNewMerchant(businessInfo: BusinessDetails)`
Creates new merchant account with business information.

```typescript
export async function createNewMerchant(
  businessInfo: BusinessDetails
): Promise<APIResponse> {
  try {
    const res = await apiClient.post('merchant/create', businessInfo);
    
    return successResponse(
      { merchantID: res.data.merchantID }, 
      'Merchant account created successfully'
    );
  } catch (error) {
    return handleError(error, 'POST | CREATE_MERCHANT', 'merchant/create');
  }
}
```

### KYC Management Functions

#### `getBusinessDocumentRefs()`
Retrieves KYC document references and upload URLs.

```typescript
export async function getBusinessDocumentRefs(): Promise<APIResponse> {
  try {
    const session = await getUserSession();
    const merchantID = session?.user?.merchantID;
    
    const res = await authenticatedApiClient({
      url: `merchant/${merchantID}/documents/refs`,
      method: 'GET'
    });
    
    return successResponse(res.data, 'Document references retrieved');
  } catch (error) {
    return handleError(error, 'GET | DOCUMENT_REFS', 'merchant/documents/refs');
  }
}
```

#### `submitKYCForReview()`
Submits KYC documentation for compliance review.

```typescript
export async function submitKYCForReview(): Promise<APIResponse> {
  try {
    const session = await getUserSession();
    const merchantID = session?.user?.merchantID;
    
    const res = await authenticatedApiClient({
      url: `merchant/${merchantID}/kyc/submit`,
      method: 'POST'
    });
    
    return successResponse(res.data, 'KYC submitted for review');
  } catch (error) {
    return handleError(error, 'POST | SUBMIT_KYC', 'merchant/kyc/submit');
  }
}
```

## Workspace Actions

File: `src/app/_actions/workspace-actions.ts`

### Workspace Management

#### `initializeWorkspace(workspaceID: string)`
Initializes workspace context and creates workspace session.

```typescript
export async function initializeWorkspace(
  workspaceID: string
): Promise<APIResponse> {
  try {
    const authSession = await getServerSession();
    if (!authSession?.accessToken) {
      return errorResponse('Authentication required');
    }
    
    const res = await authenticatedApiClient({
      url: `workspace/${workspaceID}/initialize`,
      method: 'GET'
    });
    
    // Create workspace session
    await createWorkspaceSession({
      activeWorkspace: res.data.workspace,
      workspaces: res.data.workspaces,
      workspaceIDs: res.data.workspaces.map((w: any) => w.id),
      workspacePermissions: res.data.permissions
    });
    
    return successResponse(res.data, 'Workspace initialized successfully');
  } catch (error) {
    return handleError(error, 'GET | INIT_WORKSPACE', 'workspace/initialize');
  }
}
```

### Payment Integration

#### `setupWorkspaceAPIKey()`
Generates API keys for payment integration.

```typescript
export async function setupWorkspaceAPIKey(): Promise<APIResponse> {
  try {
    const workspaceSession = await getWorkspaceSession();
    const workspaceID = workspaceSession?.activeWorkspace?.id;
    
    if (!workspaceID) {
      return errorResponse('No active workspace');
    }
    
    const res = await authenticatedApiClient({
      url: `workspace/${workspaceID}/api-key/setup`,
      method: 'POST'
    });
    
    return successResponse(res.data, 'API key configured successfully');
  } catch (error) {
    return handleError(error, 'POST | SETUP_API_KEY', 'workspace/api-key/setup');
  }
}
```

#### `updateWorkspaceCallback(callbackData: CallbackConfiguration)`
Updates webhook callback URLs for payment notifications.

```typescript
export async function updateWorkspaceCallback(
  callbackData: CallbackConfiguration
): Promise<APIResponse> {
  try {
    const workspaceSession = await getWorkspaceSession();
    const workspaceID = workspaceSession?.activeWorkspace?.id;
    
    const res = await authenticatedApiClient({
      url: `workspace/${workspaceID}/callback/update`,
      method: 'PUT',
      data: callbackData
    });
    
    return successResponse(res.data, 'Callback URL updated successfully');
  } catch (error) {
    return handleError(error, 'PUT | UPDATE_CALLBACK', 'workspace/callback');
  }
}
```

## Transaction Actions

File: `src/app/_actions/transaction-actions.ts`

### Bulk Transaction Management

#### `initializeBulkTransaction(transactionData: BulkTransactionRequest)`
Creates bulk payment batch with validation.

```typescript
export async function initializeBulkTransaction(
  transactionData: BulkTransactionRequest
): Promise<APIResponse> {
  try {
    const workspaceSession = await getWorkspaceSession();
    const workspaceID = workspaceSession?.activeWorkspace?.id;
    
    const res = await authenticatedApiClient({
      url: `workspace/${workspaceID}/transactions/bulk/initialize`,
      method: 'POST',
      data: transactionData
    });
    
    return successResponse(res.data, 'Bulk transaction initialized');
  } catch (error) {
    return handleError(error, 'POST | INIT_BULK_TXN', 'transactions/bulk/initialize');
  }
}
```

#### `reviewBatch(batchID: string, action: 'approve' | 'reject')`
Reviews and approves/rejects transaction batches.

```typescript
export async function reviewBatch(
  batchID: string, 
  action: 'approve' | 'reject'
): Promise<APIResponse> {
  try {
    const workspaceSession = await getWorkspaceSession();
    const workspaceID = workspaceSession?.activeWorkspace?.id;
    
    const res = await authenticatedApiClient({
      url: `workspace/${workspaceID}/transactions/batch/${batchID}/review`,
      method: 'POST',
      data: { action }
    });
    
    return successResponse(res.data, `Batch ${action}d successfully`);
  } catch (error) {
    return handleError(error, 'POST | REVIEW_BATCH', 'transactions/batch/review');
  }
}
```

### Reporting Functions

#### `getWalletStatementReport(filters: DateRangeFilter)`
Retrieves wallet statement data for reporting.

```typescript
export async function getWalletStatementReport(
  filters: DateRangeFilter
): Promise<APIResponse> {
  try {
    const workspaceSession = await getWorkspaceSession();
    const workspaceID = workspaceSession?.activeWorkspace?.id;
    
    const res = await authenticatedApiClient({
      url: `workspace/${workspaceID}/reports/wallet-statement`,
      method: 'GET',
      data: filters
    });
    
    return successResponse(res.data, 'Wallet statement retrieved');
  } catch (error) {
    return handleError(error, 'GET | WALLET_STATEMENT', 'reports/wallet-statement');
  }
}
```

## User Actions

File: `src/app/_actions/user-actions.ts`

### User Management

#### `createNewUser(userData: CreateUserRequest)`
Creates new user account with role assignment.

```typescript
export async function createNewUser(
  userData: CreateUserRequest
): Promise<APIResponse> {
  try {
    const session = await getUserSession();
    const merchantID = session?.user?.merchantID;
    
    const res = await authenticatedApiClient({
      url: `merchant/${merchantID}/users/create`,
      method: 'POST',
      data: { ...userData, merchantID }
    });
    
    return successResponse(res.data, 'User created successfully');
  } catch (error) {
    return handleError(error, 'POST | CREATE_USER', 'users/create');
  }
}
```

#### `assignUsersToWorkspace(assignments: WorkspaceAssignment[])`
Assigns users to workspace with role-based permissions.

```typescript
export async function assignUsersToWorkspace(
  assignments: WorkspaceAssignment[]
): Promise<APIResponse> {
  try {
    const workspaceSession = await getWorkspaceSession();
    const workspaceID = workspaceSession?.activeWorkspace?.id;
    
    const res = await authenticatedApiClient({
      url: `workspace/${workspaceID}/users/assign`,
      method: 'POST',
      data: { assignments }
    });
    
    return successResponse(res.data, 'Users assigned to workspace');
  } catch (error) {
    return handleError(error, 'POST | ASSIGN_USERS', 'workspace/users/assign');
  }
}
```

## File Conversion Actions

File: `src/app/_actions/file-conversion-actions.ts`

### Export Functions

#### `exportToCSV(data: any[], filename: string)`
Converts data to CSV format for export.

```typescript
export async function exportToCSV(
  data: any[], 
  filename: string
): Promise<APIResponse> {
  try {
    if (!data.length) {
      return errorResponse('No data to export');
    }
    
    // Convert to CSV format
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => 
      Object.values(row).map(value => 
        typeof value === 'string' && value.includes(',') 
          ? `"${value}"` 
          : value
      ).join(',')
    );
    
    const csvContent = [headers, ...rows].join('\n');
    
    return successResponse({
      content: csvContent,
      filename: `${filename}.csv`,
      mimeType: 'text/csv'
    }, 'CSV export completed');
  } catch (error) {
    return handleError(error, 'POST | EXPORT_CSV', 'file/export/csv');
  }
}
```

## API Client Configuration

### Authenticated API Client

```typescript
// lib/api-config.ts
export const authenticatedApiClient = async ({ 
  url, 
  method = 'GET', 
  data = null 
}: ApiClientRequest) => {
  const session = await getServerSession();
  const accessToken = session?.accessToken;
  
  if (!accessToken) {
    throw new Error('Authentication required');
  }
  
  const config: AxiosRequestConfig = {
    method,
    url: `${BASE_URL}/${url}`,
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    timeout: 30000, // 30 seconds
    data: method !== 'GET' ? data : undefined,
    params: method === 'GET' ? data : undefined,
  };
  
  return await axios(config);
};
```

### Response Utilities

```typescript
// Success response helper
export const successResponse = <T>(
  data: T, 
  message: string = 'Success'
): APIResponse<T> => ({
  success: true,
  message,
  data,
  status: 200
});

// Error response helper
export const errorResponse = (
  message: string, 
  status: number = 400
): APIResponse => ({
  success: false,
  message,
  data: null,
  status
});
```

## Testing Server Actions

### Unit Testing Pattern

```typescript
// __tests__/auth-actions.test.ts
import { authenticateUser } from '@/app/_actions/auth-actions';
import { apiClient } from '@/lib/api-config';

jest.mock('@/lib/api-config');
jest.mock('@/lib/session');

describe('Authentication Actions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should authenticate user successfully', async () => {
    const mockResponse = {
      data: {
        token: 'mock-jwt-token',
        message: 'Login successful'
      }
    };

    (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

    const credentials = {
      emailusername: 'test@example.com',
      password: 'password123'
    };

    const result = await authenticateUser(credentials);

    expect(result.success).toBe(true);
    expect(result.data.accessToken).toBe('mock-jwt-token');
    expect(apiClient.post).toHaveBeenCalledWith(
      'merchant/user/authentication',
      credentials
    );
  });

  it('should handle authentication failure', async () => {
    const mockError = {
      response: {
        status: 401,
        data: { error: 'Invalid credentials' }
      }
    };

    (apiClient.post as jest.Mock).mockRejectedValue(mockError);

    const credentials = {
      emailusername: 'test@example.com',
      password: 'wrongpassword'
    };

    const result = await authenticateUser(credentials);

    expect(result.success).toBe(false);
    expect(result.message).toBe('Invalid credentials');
    expect(result.status).toBe(401);
  });
});
```

### Integration Testing

```typescript
// __tests__/integration/workspace-actions.test.ts
import { initializeWorkspace } from '@/app/_actions/workspace-actions';

describe('Workspace Actions Integration', () => {
  it('should initialize workspace and create session', async () => {
    // Mock authenticated session
    jest.spyOn(require('@/lib/session'), 'getServerSession')
      .mockResolvedValue({ accessToken: 'valid-token' });

    // Mock API response
    jest.spyOn(require('@/lib/api-config'), 'authenticatedApiClient')
      .mockResolvedValue({
        data: {
          workspace: { id: 'ws-123', name: 'Test Workspace' },
          workspaces: [{ id: 'ws-123', name: 'Test Workspace' }],
          permissions: ['read', 'write']
        }
      });

    const result = await initializeWorkspace('ws-123');

    expect(result.success).toBe(true);
    expect(result.message).toBe('Workspace initialized successfully');
  });
});
```

## Performance Optimization

### Caching Strategies

```typescript
// Cache frequently accessed data
const cache = new Map<string, { data: any; timestamp: number }>();

export async function getCachedWorkspaceData(
  workspaceID: string
): Promise<APIResponse> {
  const cacheKey = `workspace:${workspaceID}`;
  const cached = cache.get(cacheKey);
  
  // Return cached data if less than 5 minutes old
  if (cached && Date.now() - cached.timestamp < 5 * 60 * 1000) {
    return successResponse(cached.data, 'Data retrieved from cache');
  }
  
  // Fetch fresh data
  const result = await getWorkspaceData(workspaceID);
  
  if (result.success) {
    cache.set(cacheKey, {
      data: result.data,
      timestamp: Date.now()
    });
  }
  
  return result;
}
```

### Request Deduplication

```typescript
// Prevent duplicate requests
const pendingRequests = new Map<string, Promise<any>>();

export async function deduplicatedRequest(
  key: string,
  requestFn: () => Promise<any>
): Promise<any> {
  if (pendingRequests.has(key)) {
    return pendingRequests.get(key);
  }
  
  const promise = requestFn().finally(() => {
    pendingRequests.delete(key);
  });
  
  pendingRequests.set(key, promise);
  return promise;
}
```

## Error Recovery

### Retry Logic

```typescript
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }
      
      // Exponential backoff
      await new Promise(resolve => 
        setTimeout(resolve, delay * Math.pow(2, attempt - 1))
      );
    }
  }
  
  throw new Error('Maximum retries exceeded');
}
```

## Related Documentation

- [Authentication System](../features/authentication/jwt-sessions.md) - JWT session management
- [API Route Handlers](./route-handlers.md) - REST API endpoints  
- [External Integrations](./external-integrations.md) - Third-party API integrations
- [Type System](../architecture/type-system.md) - TypeScript type definitions