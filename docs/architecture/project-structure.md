# Project Structure

This document provides a detailed overview of the PayBoss Merchant Portal project structure and organization.

## Overview

The PayBoss application follows Next.js 15 App Router conventions with a well-organized structure that separates concerns and promotes maintainability.

## Directory Structure

```
src/
├── app/                          # Next.js App Router
│   ├── _actions/                 # Server Actions (Business Logic Layer)
│   │   ├── auth-actions.ts       # Authentication & KYC management
│   │   ├── checkout-actions.ts   # Payment checkout URL generation
│   │   ├── config-actions.ts     # System configuration & sessions
│   │   ├── dashboard-actions.ts  # Analytics & reporting data
│   │   ├── file-conversion-actions.ts # CSV export functionality
│   │   ├── merchant-actions.ts   # Merchant account operations
│   │   ├── pocketbase-actions.ts # File upload & storage
│   │   ├── subscription-actions.ts # Subscription billing
│   │   ├── transaction-actions.ts # Transaction management
│   │   ├── user-actions.ts       # User lifecycle management
│   │   ├── vas-actions.ts        # Value-added services
│   │   └── workspace-actions.ts  # Workspace operations
│   │
│   ├── (auth)/                   # Authentication Routes
│   │   ├── login/
│   │   └── register/
│   │       ├── page.tsx          # Registration form
│   │       └── [ID]/page.tsx     # TPIN-based registration
│   │
│   ├── (external)/               # Public Routes
│   │   ├── checkout/             # Payment checkout pages
│   │   ├── docs/                 # API documentation
│   │   ├── invoice/[ID]/         # Public invoice pages
│   │   ├── privacy-policy/
│   │   ├── subscriptions/        # Subscription landing
│   │   └── support/              # Support portal
│   │
│   ├── dashboard/[workspaceID]/  # Protected Workspace Routes
│   │   ├── collections/          # Payment Collection Management
│   │   │   ├── api-integration/  # API integration setup
│   │   │   ├── invoicing/        # Invoice management
│   │   │   ├── subscriptions/    # Subscription collections
│   │   │   └── till-collections/ # Till number collections
│   │   ├── disbursements/        # Payment Disbursements
│   │   │   └── create/[protocol]/ # Bulk/Direct payments
│   │   ├── profile/              # User profile management
│   │   ├── reports/              # Analytics & Reporting
│   │   │   ├── collection/       # Collection reports
│   │   │   ├── statement/        # Statement reports
│   │   │   └── disbursements/    # Disbursement reports
│   │   └── workspace-settings/   # Workspace configuration
│   │
│   ├── manage-account/           # Account Management
│   │   ├── account-verification/ # KYC document submission
│   │   ├── profile/              # Account profile
│   │   ├── users/                # User management
│   │   └── workspaces/           # Workspace administration
│   │
│   ├── workspaces/               # Workspace selection
│   ├── api/                      # API Route Handlers
│   │   ├── logout/route.ts       # Session cleanup
│   │   └── sentry-example-api/route.ts # Error monitoring
│   │
│   ├── layout.tsx                # Root layout with metadata
│   ├── providers.tsx             # App providers setup
│   ├── loading.tsx               # Global loading UI
│   ├── not-found.tsx             # 404 error page
│   └── global-error.tsx          # Global error boundary
│
├── components/                   # Reusable UI Components
│   ├── base/                     # Core UI primitives
│   │   ├── alert.tsx
│   │   ├── custom-card.tsx
│   │   ├── nav-link.tsx
│   │   └── status-message.tsx
│   ├── charts/                   # Data visualization
│   │   └── ReportsBarChart/
│   ├── elements/                 # Complex UI elements
│   │   ├── empty-state.tsx
│   │   ├── screen-lock.tsx
│   │   └── user-profile-card.tsx
│   ├── forms/                    # Form components
│   │   ├── support-form.tsx
│   │   └── signup-fragments/
│   ├── modals/                   # Modal dialogs
│   └── ui/                       # Base UI components
│       ├── button.tsx
│       ├── card.tsx
│       ├── sheet.tsx
│       └── skeleton.tsx
│
├── context/                      # Zustand State Stores
│   ├── auth-store.ts             # Authentication state
│   ├── payment-store.ts          # Payment operations state
│   ├── wallet-store.ts           # Wallet management state
│   └── workspaces-store.ts       # Workspace management state
│
├── hooks/                        # Custom React Hooks
│   ├── use-checkout-transaction-status.ts
│   ├── use-config-options.ts
│   ├── use-debounce.ts
│   ├── use-mobile.ts
│   ├── use-network.ts
│   ├── use-profile-info.ts
│   └── use-workspaces.ts
│
├── lib/                          # Utilities & Configuration
│   ├── api-config.ts             # API client configuration
│   ├── constants.ts              # Application constants
│   ├── session.ts                # Session management utilities
│   ├── table-columns.ts          # Data table configurations
│   └── utils.ts                  # General utilities
│
├── types/                        # TypeScript Type Definitions
│   ├── index.ts                  # Core types (APIResponse, Sessions)
│   ├── account.ts                # Account & user types
│   ├── invoice.ts                # Invoice structure types
│   └── stores.ts                 # Store type definitions
│
└── middleware.ts                 # Next.js middleware (Route protection)
```

## Architecture Patterns

### Next.js App Router Structure

The application leverages Next.js 15's App Router with the following conventions:

#### Route Groups
- `(auth)/` - Authentication-related pages
- `(external)/` - Publicly accessible pages
- `dashboard/[workspaceID]/` - Workspace-protected routes

#### Dynamic Routes
- `[workspaceID]` - Workspace-specific routing
- `[ID]` - Entity-specific pages (invoices, batches, etc.)
- `[protocol]` - Payment protocol routing (DIRECT, VOUCHER)

### Component Organization

#### Base Components (`components/base/`)
Fundamental UI components used throughout the application:
- Navigation components (`nav-link.tsx`)
- Status indicators (`status-message.tsx`)
- Cards and containers (`custom-card.tsx`)

#### Elements (`components/elements/`)
Complex, composed UI elements:
- User interfaces (`user-profile-card.tsx`)
- Navigation systems (`side-navbar.tsx`)
- Empty states (`empty-state.tsx`)

#### Forms (`components/forms/`)
Form-specific components with validation:
- Authentication forms (`login-form.tsx`)
- Registration workflow (`signup-fragments/`)
- Invoice forms (`invoice-form.tsx`)

#### UI Primitives (`components/ui/`)
Basic HTML element wrappers:
- Buttons, inputs, cards
- Loading states and skeletons
- Form controls

### Server Actions Layer (`app/_actions/`)

Business logic is organized by domain:

#### Domain-Specific Actions
- **Authentication** (`auth-actions.ts`) - Login, registration, KYC
- **Workspace Management** (`workspace-actions.ts`) - Multi-tenancy
- **Transactions** (`transaction-actions.ts`) - Payment processing
- **User Management** (`user-actions.ts`) - User lifecycle
- **Reporting** (`dashboard-actions.ts`) - Analytics and reports

#### Utility Actions
- **File Operations** (`pocketbase-actions.ts`) - File uploads
- **Data Export** (`file-conversion-actions.ts`) - CSV generation
- **Configuration** (`config-actions.ts`) - System settings

### State Management (`context/`)

Zustand stores organized by functional area:

#### Core Stores
- **Auth Store** (`auth-store.ts`) - Authentication state
- **Workspace Store** (`workspaces-store.ts`) - Multi-tenant state
- **Payment Store** (`payment-store.ts`) - Transaction operations
- **Wallet Store** (`wallet-store.ts`) - Wallet operations

### Type System (`types/`)

Comprehensive TypeScript definitions:

#### Core Types (`index.ts`)
- API response structures
- Session management types
- Pagination and filtering types

#### Domain Types
- **Account Types** (`account.ts`) - User and business entities
- **Invoice Types** (`invoice.ts`) - Billing structures
- **Store Types** (`stores.ts`) - State management types

### Configuration & Utilities (`lib/`)

#### Core Utilities
- **API Configuration** (`api-config.ts`) - HTTP client setup
- **Session Management** (`session.ts`) - JWT handling
- **Constants** (`constants.ts`) - Application-wide constants
- **Utils** (`utils.ts`) - Helper functions

#### Specialized Utilities
- **Table Configurations** (`table-columns.ts`) - Data table setups
- **Form Schemas** - Validation schemas

### Custom Hooks (`hooks/`)

React hooks for common functionality:
- **Data Fetching** (`use-profile-info.ts`)
- **UI State** (`use-mobile.ts`)
- **Business Logic** (`use-workspaces.ts`)
- **Performance** (`use-debounce.ts`)

## File Naming Conventions

### Components
- **Pascal Case** for components: `UserProfileCard.tsx`
- **Kebab Case** for files: `user-profile-card.tsx`
- **Index files** for component exports

### Server Actions
- **Domain-based naming**: `auth-actions.ts`
- **Descriptive function names**: `authenticateUser()`, `createWorkspace()`

### Types
- **Domain-based organization**: `account.ts`, `invoice.ts`
- **Interface naming**: `UserSession`, `APIResponse`

### Hooks
- **use- prefix**: `use-profile-info.ts`
- **Descriptive names**: `use-checkout-transaction-status.ts`

## Import/Export Patterns

### Barrel Exports
Components use index files for clean imports:
```typescript
// components/ui/index.ts
export { Button } from './button';
export { Card } from './card';
export { Input } from './input';
```

### Server Actions
Centralized exports for server actions:
```typescript
// app/_actions/index.ts
export * from './auth-actions';
export * from './workspace-actions';
export * from './transaction-actions';
```

### Types
Organized type exports:
```typescript
// types/index.ts
export type { APIResponse, UserSession } from './core';
export type { User, BusinessDetails } from './account';
```

## Route Protection Strategy

### Middleware Layer (`middleware.ts`)
- Session validation
- Route-based access control
- Workspace membership verification

### Layout-Based Protection
- Workspace context validation
- Role-based UI rendering
- Authentication state management

## Related Documentation

- [Authentication System](./authentication.md) - Authentication architecture
- [State Management](./state-management.md) - Zustand store patterns
- [Type System](./type-system.md) - TypeScript implementation
- [Middleware & Routing](./middleware.md) - Route protection