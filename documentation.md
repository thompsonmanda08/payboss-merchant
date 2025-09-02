# PayBoss Merchant Application - Complete Architecture Documentation

## Table of Contents
1. [Overview](#overview)
2. [Project Structure](#project-structure)
3. [Authentication System](#authentication-system)
4. [Server Actions Architecture](#server-actions-architecture)
5. [State Management](#state-management)
6. [Type System](#type-system)
7. [Route Protection & Middleware](#route-protection--middleware)
8. [API Route Handlers](#api-route-handlers)
9. [Database Integration](#database-integration)
10. [Key Features](#key-features)
11. [Development & Deployment](#development--deployment)

---

## Overview

PayBoss is a comprehensive merchant payment management platform built with **Next.js 15**, **React 19**, and **TypeScript**. The application provides businesses with tools to manage financial inflows and outflows, including payment processing, invoice generation, transaction reporting, workspace management, and KYC compliance.

### Technology Stack
- **Frontend**: Next.js 15, React 19, TypeScript
- **UI Framework**: HeroUI (NextUI fork), TailwindCSS
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **Authentication**: Custom JWT-based system with Jose
- **Database**: PocketBase for file storage
- **Styling**: TailwindCSS with custom design system
- **Charts**: Chart.js, Recharts
- **File Processing**: React Dropzone, jsPDF
- **Monitoring**: Sentry

---

## Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── _actions/                 # Server Actions (Business Logic)
│   │   ├── auth-actions.ts       # Authentication & KYC
│   │   ├── checkout-actions.ts   # Payment checkout URLs
│   │   ├── config-actions.ts     # System configuration
│   │   ├── dashboard-actions.ts  # Analytics & reporting
│   │   ├── file-conversion-actions.ts # CSV exports
│   │   ├── merchant-actions.ts   # Merchant management
│   │   ├── pocketbase-actions.ts # File uploads
│   │   ├── subscription-actions.ts # Subscription billing
│   │   ├── transaction-actions.ts # Transaction management
│   │   ├── user-actions.ts       # User management
│   │   ├── vas-actions.ts        # Value-added services
│   │   └── workspace-actions.ts  # Workspace operations
│   │
│   ├── (auth)/                   # Authentication routes
│   │   ├── login/page.tsx
│   │   └── register/
│   │       ├── page.tsx
│   │       └── [ID]/page.tsx     # TPIN-based registration
│   │
│   ├── (external)/               # Public routes
│   │   ├── checkout/
│   │   ├── docs/
│   │   ├── invoice/[ID]/
│   │   ├── privacy-policy/
│   │   ├── subscriptions/
│   │   └── support/
│   │
│   ├── dashboard/[workspaceID]/  # Protected workspace routes
│   │   ├── collections/          # Payment collections
│   │   │   ├── api-integration/
│   │   │   ├── invoicing/
│   │   │   ├── subscriptions/
│   │   │   └── till-collections/
│   │   ├── disbursements/        # Payment disbursements
│   │   ├── profile/
│   │   ├── reports/              # Analytics & reporting
│   │   └── workspace-settings/
│   │
│   ├── manage-account/           # Account management
│   │   ├── account-verification/ # KYC processes
│   │   ├── profile/
│   │   ├── users/               # User management
│   │   └── workspaces/
│   │
│   ├── workspaces/              # Workspace selection
│   ├── api/                     # API routes
│   │   ├── logout/route.ts
│   │   └── sentry-example-api/route.ts
│   │
│   ├── layout.tsx               # Root layout with providers
│   ├── providers.tsx            # App providers setup
│   ├── loading.tsx
│   ├── not-found.tsx
│   └── global-error.tsx
│
├── components/                  # Reusable UI components
│   ├── base/                   # Core UI components
│   ├── charts/                 # Data visualization
│   ├── elements/               # Complex UI elements
│   ├── forms/                  # Form components
│   ├── modals/                 # Modal dialogs
│   └── ui/                     # Base UI primitives
│
├── context/                    # Zustand stores
│   ├── auth-store.ts          # Authentication state
│   ├── payment-store.ts       # Payment operations
│   ├── wallet-store.ts        # Wallet management
│   └── workspaces-store.ts    # Workspace management
│
├── hooks/                     # Custom React hooks
├── lib/                       # Utilities & configuration
├── types/                     # TypeScript type definitions
└── middleware.ts              # Next.js middleware
```

---

## Authentication System

### JWT-Based Session Management

The application uses a custom JWT authentication system with multiple session types:

#### Session Types
1. **Auth Session** (`src/lib/session.ts:46-51`)
   - Contains access token and screen lock state
   - 1-hour expiration with automatic refresh
   - Stored in HTTP-only cookies

2. **User Session** (`src/lib/session.ts:53-59`)
   - User details, merchant ID, permissions, KYC status
   - Synchronized with auth session lifecycle

3. **Workspace Session** (`src/lib/session.ts:61-68`)
   - Active workspace, permissions, workspace list
   - Multi-tenant workspace context

#### Key Functions
```typescript
// Session creation
createAuthSession(accessToken: string)
createUserSession(session: UserSession)
createWorkspaceSession(session: WorkspaceSession)

// Session management
verifySession(): Promise<boolean>
getServerSession(): Promise<AuthSession | null>
updateAuthSession(fields: any)
deleteSession()
```

#### Authentication Flow
1. User logs in via `authenticateUser()` (`src/app/_actions/auth-actions.ts:33-51`)
2. JWT token created and stored in HTTP-only cookie
3. User session established with merchant context
4. Workspace session initialized based on user permissions
5. Middleware validates sessions on each request

### Password Security
- Admin password reset with random generation
- Force password change on first login
- Screen lock functionality for idle sessions

---

## Server Actions Architecture

Server Actions provide the core business logic layer, organized by functional domain:

### 1. Authentication Actions (`auth-actions.ts`)
**Purpose**: Handles authentication, merchant onboarding, and KYC processes

**Key Functions**:
- `authenticateUser(credentials)` - User login with session creation
- `validateTPIN(tpin)` - TPIN validation for merchant onboarding
- `createNewMerchant(businessInfo)` - New merchant account creation
- `submitMerchantBankDetails()` - Bank account information submission
- `getBusinessDocumentRefs()` - KYC document management
- `submitKYCForReview()` - KYC submission workflow
- `lockScreenOnUserIdle(state)` - Session security management

### 2. Workspace Actions (`workspace-actions.ts`)
**Purpose**: Multi-tenant workspace operations and payment integrations

**Key Functions**:
- `initializeWorkspace(workspaceID)` - Workspace session setup
- `setupWorkspaceAPIKey()` - Payment API integration
- `generateWorkspaceTillNumber()` - Till number generation
- `activateWorkspaceTerminals()` - Terminal management
- `submitPOP()` - Proof of Payment handling
- `approveWalletPrefund()` - Wallet funding operations
- `updateWorkspaceCallback()` - Webhook configuration

### 3. Transaction Actions (`transaction-actions.ts`)
**Purpose**: Comprehensive transaction and payment management

**Key Functions**:
- `getAllBulkTransactions()` - Bulk payment processing
- `initializeBulkTransaction()` - Batch payment creation
- `reviewBatch()` - Transaction approval workflow
- `getWalletStatementReport()` - Financial reporting
- `getBulkAnalyticReports()` - Analytics and insights
- `getCollectionsReport()` - Collection tracking

### 4. User Actions (`user-actions.ts`)
**Purpose**: User lifecycle and access management

**Key Functions**:
- `createNewUser()` - User account creation
- `assignUsersToWorkspace()` - Role-based access control
- `updateProfileData()` - User profile management
- `changeUserPassword()` - Password management
- `adminResetUserPassword()` - Administrative controls

### 5. Subscription Actions (`subscription-actions.ts`)
**Purpose**: Subscription billing and member management

**Key Functions**:
- `createSubscriptionPack()` - Subscription package creation
- `uploadSubscriptionMembers()` - Member list management
- `startSubscriptionPayment()` - Subscription payment processing
- `validateSubscriptionMember()` - Member eligibility validation

### Error Handling Pattern
All server actions follow a consistent error handling pattern:

```typescript
try {
  const res = await authenticatedApiClient({ url, method, data });
  return successResponse(res.data, message);
} catch (error: Error | any) {
  return handleError(error, 'METHOD | ACTION_NAME', url);
}
```

### Authentication Requirements
- Most actions require `authenticatedApiClient` for API calls
- Merchant context validation for business operations
- Workspace permissions for workspace-specific actions
- Role-based access control enforcement

---

## State Management

The application uses **Zustand** for client-side state management with four main stores:

### 1. Auth Store (`auth-store.ts`)
**Purpose**: Authentication state and user onboarding flow

**State Structure**:
```typescript
{
  isLoading: boolean;
  merchantID: string;
  isValidTPIN: boolean;
  isKYCSent: boolean;
  isAccountCreated: boolean;
  businessInfo: BusinessDetails;
  bankDetails: BankAccountDetails;
  newAdminUser: AccountOwner;
  loginDetails: LoginPayload;
  password: ChangePassword;
  error: ErrorState;
}
```

**Key Methods**:
- `updateLoginDetails()` - Login form management
- `setBusinessInfo()` - Merchant onboarding data
- `handleUserLogOut()` - Logout with cleanup
- `resetAuthData()` - State reset

### 2. Payment Store (`payment-store.ts`)
**Purpose**: Payment operations and transaction management

**State Structure**:
```typescript
{
  selectedProtocol: string; // 'DIRECT' | 'VOUCHER'
  selectedBatch: any;
  paymentAction: {
    type: string;
    url: string;
    batch_name: string;
    file: File | null;
  };
  // Modal states
  openPaymentsModal: boolean;
  openBatchDetailsModal: boolean;
  // ... other modal states
}
```

**Key Methods**:
- `setPaymentAction()` - Payment operation configuration
- `openRecordsModal()` - Batch record validation UI
- `updatePaymentFields()` - Form data management
- `resetPaymentData()` - State cleanup

### 3. Workspace Store (`workspaces-store.ts`)
**Purpose**: Workspace user management with complex business logic

**State Structure**:
```typescript
{
  addedUsers: any[];
  existingUsers: any[];
  selectedUser: any;
  isLoading: boolean;
  isEditingUser: boolean;
  error: ErrorState;
}
```

**Key Methods**:
- `handleAddToWorkspace()` - User assignment with validation
- `handleUserRoleChange()` - Role-based access control
- `handleSubmitAddedUsers()` - Batch user operations
- `handleResetUserPassword()` - Administrative functions
- `handleDeleteFromWorkspace()` - User removal

### 4. Wallet Store (`wallet-store.ts`)
**Purpose**: Wallet funding and proof of payment management

**State Structure**:
```typescript
{
  selectedPrefund: any;
  prefundApproval: {
    action: string;
    remarks: string;
  };
  formData: {
    amount: string;
    bank_rrn: string;
    date_of_deposit: string;
    url: string;
    name: string;
  };
  walletLoading: boolean;
  openAttachmentModal: boolean;
}
```

### Store Integration Patterns
- **Toast Notifications**: Integrated with HeroUI toast system for user feedback
- **Error Handling**: Consistent error state management across all stores
- **Loading States**: Granular loading indicators for better UX
- **Form Validation**: Client-side validation with server-side confirmation
- **State Persistence**: Automatic cleanup and reset functionality

---

## Type System

The application uses comprehensive TypeScript typing for type safety and developer experience:

### Core Types (`types/index.ts`)

#### API Response Structure
```typescript
export type APIResponse = {
  success: boolean;
  message: string;
  data: any;
  status?: number;
  [x: string]: unknown;
};
```

#### Session Types
```typescript
export type AuthSession = JWTPayload & {
  accessToken: string;
  refreshToken?: string;
  screenLocked?: boolean;
  [x: string]: any;
};

export type UserSession = {
  user: Partial<User> | null;
  merchantID: string;
  userPermissions: object[];
  kyc: any;
  [x: string]: unknown;
};

export type WorkspaceSession = {
  workspaceType: string | null;
  workspaces: any[];
  workspaceIDs: string[];
  activeWorkspace?: Workspace | null;
  workspacePermissions?: any;
  [x: string]: any;
};
```

#### Pagination and Filtering
```typescript
export type DateRangeFilter = {
  start_date?: string;
  end_date?: string;
  page?: number;
  limit?: number;
  [x: string]: any;
};

export type Pagination = {
  page: number;
  limit: number;
  total?: number;
  total_pages?: number;
  hasNext?: boolean;
  hasPrev?: boolean;
  [x: string]: any;
};
```

### Account Types (`types/account.ts`)

#### Authentication
```typescript
export type LoginPayload = {
  emailusername: string;
  password: string;
};
```

#### Business Information
```typescript
export type BusinessDetails = {
  name: string;
  company_email: string;
  contact: string;
  tpin: string;
  companyTypeID: string;
  date_of_incorporation: string;
  physical_address: string;
  provinceID: string;
  cityID: string;
  website: string;
  super_merchant_id: string;
};

export type BankAccountDetails = {
  account_name: string;
  account_number: string;
  bankID: string;
  branch_name?: string;
  branch_code?: string;
  currencyID?: string;
};
```

#### KYC Document Management
```typescript
export type DocumentUrls = {
  cert_of_incorporation_url: string;
  share_holder_url: string;
  director_nrc_url: string;
  passport_photos_url: string;
  tax_clearance_certificate_url: string;
  company_profile_url: string;
  organisation_structure_url: string;
  proof_of_address_url: string;
  bank_statement_url: string;
  articles_of_association_url: string;
  professional_license_url: string;
};
```

### Store Types (`types/stores.ts`)

Comprehensive typing for Zustand stores with method signatures:

```typescript
export type AuthStoreType = {
  // State
  merchantID: string;
  isLoading: boolean;
  businessInfo: BusinessDetails;
  loginDetails: LoginPayload;
  
  // Actions
  setBusinessInfo: (businessInfo: BusinessDetails) => void;
  updateLoginDetails: (fields: Partial<LoginPayload>) => void;
  handleUserLogOut: () => Promise<void>;
  resetAuthData: () => void;
};
```

### Invoice Types (`types/invoice.ts`)

Detailed invoice structure for billing functionality:

```typescript
export type Invoice = {
  id: string | number;
  workspaceID: string | number;
  invoiceID: string | number;
  date: string | Date;
  from: InvoiceFrom;
  billedTo: InvoiceBilledTo;
  items: InvoiceItem[];
  taxRate: number;
  tax: number;
  total: number;
  dueAmount: number;
  status: string;
  note: string;
};
```

---

## Route Protection & Middleware

### Next.js Middleware (`middleware.ts`)

The middleware provides comprehensive route protection and workspace-based access control:

#### Route Categories
```typescript
const PUBLIC_ROUTES = [
  '/', '/login', '/register', '/support', 
  '/checkout', '/invoice', '/docs', '/subscriptions'
];

const PUBLIC_PREFIXES = [
  '/invoice/', '/checkout/', '/docs/', 
  '/subscriptions/', '/register/'
];
```

#### Protection Logic
1. **Asset Exclusion**: Bypasses middleware for static assets and Next.js internals
2. **Authentication Check**: Validates JWT token presence and validity
3. **Workspace Validation**: Ensures user belongs to requested workspace
4. **Route Redirection**: Smart redirects based on authentication state

#### Workspace Access Control
```typescript
// Extract workspace ID from URL
const urlRouteParams = pathname.match(/^\/dashboard\/([^\/]+)\/?$/);
const workspaceID = urlRouteParams[1];

// Validate workspace membership
if (!workspaceIDs?.includes(workspaceID)) {
  return NextResponse.redirect(new URL('/workspaces', request.url));
}
```

#### Authentication Flow
```typescript
// Redirect unauthenticated users
if (!accessToken && !isPublicRoute) {
  url.pathname = '/login';
  return NextResponse.redirect(url);
}

// Redirect authenticated users away from auth pages
if (accessToken && isAuthPage) {
  url.pathname = '/workspaces';
  return NextResponse.redirect(url);
}
```

---

## API Route Handlers

### Logout Handler (`api/logout/route.ts`)
```typescript
export async function GET() {
  try {
    const res = await deleteSession();
    return NextResponse.json({
      success: res.success,
      redirect: '/login',
      message: res.message,
    });
  } catch (error) {
    // Comprehensive error handling
    return NextResponse.json({
      success: false,
      message: error?.response?.data?.error || 'No Server Response',
      data: error?.response?.data,
      status: error?.response?.status,
    });
  }
}
```

### Error Monitoring (`api/sentry-example-api/route.ts`)
Dedicated endpoint for testing Sentry error tracking:
```typescript
export function GET() {
  throw new SentryExampleAPIError(
    'This error is raised on the backend called by the example page.'
  );
}
```

---

## Database Integration

### PocketBase Integration
The application uses PocketBase for file storage and document management:

#### File Upload Handler (`pocketbase-actions.ts`)
```typescript
export async function uploadFile(file: File, fileRecordId?: string) {
  const session = await getUserSession();
  const merchantID = session?.user?.merchantID;
  
  const formData = new FormData();
  formData.append('merchant_id', merchantID);
  formData.append('file_attachment', file);
  
  // Upload or update logic
  const endpoint = fileRecordId 
    ? `collections/temp_file_storage/records/${fileRecordId}`
    : 'collections/temp_file_storage/records';
    
  return await pb.send(endpoint, {
    method: fileRecordId ? 'PATCH' : 'POST',
    body: formData,
  });
}
```

### External API Integration
The application integrates with external payment APIs through a standardized client:

#### API Configuration (`lib/api-config.ts`)
```typescript
const authenticatedApiClient = async ({ url, method = 'GET', data = null }) => {
  const session = await getServerSession();
  const accessToken = session?.accessToken;
  
  const config = {
    method,
    url: `${BASE_URL}/${url}`,
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    data,
  };
  
  return await axios(config);
};
```

---

## Key Features

### 1. Multi-Tenant Workspace Architecture
- **Workspace Isolation**: Complete data separation between workspaces
- **Role-Based Access Control**: Granular permissions per workspace
- **Workspace Switching**: Dynamic workspace context switching
- **Collaborative Features**: User invitation and role management

### 2. Payment Processing
- **Multiple Payment Methods**: Mobile money, bank cards, direct transfers
- **Bulk Operations**: CSV upload for batch payments
- **Transaction Validation**: Multi-stage approval workflows
- **Real-time Status**: Live transaction status tracking

### 3. Financial Reporting
- **Analytics Dashboard**: Comprehensive business insights
- **Custom Date Ranges**: Flexible reporting periods
- **Export Capabilities**: CSV export for all report types
- **Visual Charts**: Interactive data visualization

### 4. KYC Compliance
- **Document Management**: Secure document upload and storage
- **Verification Workflow**: Multi-step KYC approval process
- **Compliance Tracking**: Status monitoring and notifications
- **Regulatory Compliance**: Adherence to financial regulations

### 5. Invoice Management
- **Invoice Generation**: Professional invoice creation
- **Public Invoice Links**: Shareable payment links
- **Tax Calculations**: Automatic tax computation
- **Payment Tracking**: Invoice payment status monitoring

### 6. Security Features
- **JWT Authentication**: Secure token-based authentication
- **Session Management**: Automatic session refresh and cleanup
- **Screen Lock**: Idle timeout protection
- **Audit Trail**: Comprehensive activity logging

---

## Development & Deployment

### Environment Configuration
```typescript
// Required environment variables
NEXT_PUBLIC_AUTH_SECRET=<32+ character secret>
POCKETBASE_URL=<PocketBase instance URL>
API_BASE_URL=<Backend API URL>
```

### Build Configuration
```json
{
  "scripts": {
    "dev": "next dev --turbo",
    "build": "next build",
    "build:clean": "rm -rf .next && next build",
    "build:production": "NODE_ENV=production npm run build:clean",
    "start": "next start",
    "type-check": "tsc",
    "lint": "next lint",
    "format": "prettier --write \"**/*.{js,jsx,ts,tsx,json,css,md}\""
  }
}
```

### Performance Optimizations
- **Turbo Mode**: Fast development with `--turbo` flag
- **Code Splitting**: Automatic route-based splitting
- **Image Optimization**: Next.js Image component with Sharp
- **Bundle Analysis**: Built-in bundle analyzer
- **Caching Strategy**: React Query with stale-while-revalidate

### Monitoring & Error Tracking
- **Sentry Integration**: Comprehensive error monitoring
- **Performance Monitoring**: Real-time performance metrics
- **User Session Tracking**: Anonymous usage analytics
- **Error Boundaries**: Graceful error handling

### Testing Strategy
- **Type Safety**: Comprehensive TypeScript coverage
- **Server Actions**: Direct testing of business logic
- **Component Testing**: UI component isolation testing
- **Integration Testing**: End-to-end workflow validation

---

## Conclusion

The PayBoss Merchant Application represents a comprehensive, production-ready payment management platform built with modern web technologies. Its architecture emphasizes:

- **Security**: JWT-based authentication with comprehensive session management
- **Scalability**: Multi-tenant workspace architecture with role-based access control
- **Developer Experience**: Comprehensive TypeScript typing and clear separation of concerns
- **User Experience**: Responsive design with real-time feedback and error handling
- **Business Logic**: Well-structured server actions with standardized error handling
- **Data Management**: Efficient state management with Zustand and React Query
- **Performance**: Optimized Next.js configuration with modern caching strategies

The codebase follows Next.js 15 best practices with App Router, server actions, and modern React patterns, making it maintainable and extensible for future development needs.