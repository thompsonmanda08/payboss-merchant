# PayBoss Merchant Portal

[![Next.js](https://img.shields.io/badge/Next.js-15.4.6-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.1.1-blue)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-blue)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.1.12-38bdf8)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-Proprietary-red)](./LICENSE.txt)

**PayBoss** is a comprehensive merchant payment management platform designed to help businesses efficiently manage their financial inflows and outflows. Built with cutting-edge technologies, it provides a robust solution for payment processing, transaction management, workspace collaboration, and financial reporting.

## 🌟 Features

### Core Functionality
- **Multi-Tenant Workspace Management** - Collaborative workspace environment with role-based access control
- **Payment Processing** - Support for multiple payment methods including mobile money, bank cards, and direct transfers
- **Bulk Transaction Management** - CSV-based bulk payment processing with validation and approval workflows
- **Invoice Generation** - Professional invoice creation with public payment links
- **Financial Reporting** - Comprehensive analytics dashboard with exportable reports
- **KYC Compliance** - Document management and verification workflow
- **Real-time Transaction Tracking** - Live status monitoring and notifications

### Security & Authentication
- **JWT-Based Authentication** - Secure token-based authentication with automatic refresh
- **Session Management** - Multi-session type management (Auth, User, Workspace)
- **Screen Lock Protection** - Automatic idle timeout with screen lock
- **Role-Based Access Control** - Granular permissions system
- **Audit Trail** - Comprehensive activity logging

### Developer Experience
- **TypeScript First** - Comprehensive type safety across the application
- **Server Actions** - Modern Next.js server-side business logic
- **Zustand State Management** - Efficient client-side state management
- **React Query** - Optimized data fetching with caching
- **Error Monitoring** - Integrated Sentry error tracking

## 🗂️ Project Structure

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

## 🚀 Technology Stack

### Frontend Framework
- **Next.js 15.4.6** - React framework with App Router
- **React 19.1.1** - User interface library
- **TypeScript 5.9.2** - Type-safe development

### UI & Styling
- **HeroUI 2.8.2** - Modern UI component library
- **TailwindCSS 4.1.12** - Utility-first CSS framework
- **Framer Motion 12.23.12** - Animation library
- **Lucide React** - Icon library

### State Management
- **Zustand 5.0.7** - Lightweight state management
- **TanStack Query 5.85.2** - Server state management

### Data & APIs
- **Axios 1.11.0** - HTTP client
- **Jose 6.0.12** - JWT handling
- **PocketBase 0.25.2** - File storage backend

### Visualization & Export
- **Chart.js 4.5.0** - Data visualization
- **Recharts 3.1.2** - React charts
- **jsPDF 3.0.1** - PDF generation
- **React Dropzone 14.3.8** - File uploads

### Development & Monitoring
- **Sentry 10.5.0** - Error monitoring
- **ESLint & Prettier** - Code quality
- **Sharp** - Image optimization

## ⚙️ Installation & Development

### Prerequisites
- **Node.js** >= 18.0.0
- **npm** or **yarn** or **bun**

### Environment Variables
Create a `.env.local` file in the root directory:

```env
# Authentication
NEXT_PUBLIC_AUTH_SECRET=your-32-character-secret-key
AUTH_SECRET=your-32-character-secret-key

# API Configuration
API_BASE_URL=https://your-api-backend.com
NEXT_PUBLIC_API_URL=https://your-api-backend.com

# PocketBase Configuration
POCKETBASE_URL=https://your-pocketbase-instance.com

# Sentry (Optional)
SENTRY_DSN=your-sentry-dsn
NEXT_PUBLIC_SENTRY_DSN=your-public-sentry-dsn

# Environment
NODE_ENV=development
```

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd payboss-merchant

# Install dependencies
npm install
# or
yarn install
# or
bun install
```

### Development Server

```bash
# Start development server
npm run dev
# or
yarn dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

```bash
# Development
npm run dev              # Start development server with Turbo
npm run type-check       # Run TypeScript type checking
npm run type-check:watch # Watch mode type checking

# Production Build
npm run build            # Build for production
npm run build:clean      # Clean build (removes .next folder)
npm run build:production # Production build with NODE_ENV=production
npm run start            # Start production server

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues
npm run format           # Format code with Prettier
npm run format:check     # Check code formatting
npm run lint:format      # Run lint fix and format together
```

## 🐳 Docker Deployment

### Development Docker Build

```bash
# Build Docker image
docker build -t payboss-merchant-portal .

# Run container
docker run -p 3000:3000 --name payboss-merchant-portal payboss-merchant-portal
```

### Production Docker Build

```bash
# Build production Docker image with version
docker build --build-arg VERSION=1.0.1 -t payboss-merchant-portal:1.0.1 .

# Tag for registry (GitLab example)
docker tag payboss-merchant-portal:1.0.1 registry.gitlab.com/payboss/frontend/merchant-web-portal:1.0.1

# Push to registry
docker push registry.gitlab.com/payboss/frontend/merchant-web-portal:1.0.1
```

### Pull & Run Production Image

```bash
# Pull from registry
docker pull registry.gitlab.com/payboss/frontend/merchant-web-portal:latest

# Run production container
docker run -d \
  -p 3000:3000 \
  --name payboss-merchant-portal \
  -e API_BASE_URL=https://your-production-api.com \
  -e NEXT_PUBLIC_AUTH_SECRET=your-production-secret \
  registry.gitlab.com/payboss/frontend/merchant-web-portal:latest
```

## 🏗️ Architecture Overview

### Authentication Flow
1. **JWT-Based Sessions** - Secure token authentication with automatic refresh
2. **Multi-Session Management** - Auth, User, and Workspace sessions
3. **Route Protection** - Middleware-based route protection with workspace validation
4. **Role-Based Access** - Granular permissions per workspace

### State Management Pattern
```typescript
// Zustand store example
const useAuthStore = create<AuthStoreType>((set, get) => ({
  // State
  isLoading: false,
  businessInfo: initialBusinessInfo,
  
  // Actions
  setBusinessInfo: (businessInfo) => set({ businessInfo }),
  handleUserLogOut: async () => {
    // Logout logic with cleanup
    const response = await fetch('/api/logout');
    if (response.ok) {
      get().resetAuthData();
      window.location.href = '/login';
    }
  },
}));
```

### Server Actions Pattern
```typescript
// Server action example
'use server';
export async function authenticateUser(credentials: LoginPayload): Promise<APIResponse> {
  try {
    const res = await apiClient.post('merchant/user/authentication', credentials);
    const accessToken = res.data?.token;
    
    await createAuthSession(accessToken);
    return successResponse({ accessToken }, res.data?.message);
  } catch (error) {
    return handleError(error, 'POST | LOGIN', 'merchant/user/authentication');
  }
}
```

## 📱 Key Features Deep Dive

### Multi-Tenant Workspaces
- **Workspace Isolation** - Complete data separation between workspaces
- **Dynamic Context Switching** - Seamless workspace navigation
- **Collaborative Management** - User invitation and role assignment
- **Workspace-Specific Settings** - API keys, webhooks, and configurations

### Payment Processing
- **Multiple Payment Methods** - Mobile money, bank cards, direct bank transfers
- **Bulk Operations** - CSV upload for batch payments with validation
- **Transaction Workflows** - Multi-stage approval and review processes
- **Real-time Tracking** - Live transaction status updates

### Financial Reporting
- **Analytics Dashboard** - Comprehensive business insights with charts
- **Custom Date Ranges** - Flexible reporting periods
- **Export Capabilities** - CSV export for all data types
- **Transaction Categorization** - Organized financial data

### Security Features
- **Screen Lock** - Automatic idle timeout protection
- **Session Security** - HTTP-only cookies with secure flags
- **CSRF Protection** - Built-in Next.js CSRF protection
- **Input Validation** - Client and server-side validation

## 🔧 Configuration

### Next.js Configuration
The app uses Next.js 15 with App Router, optimized for production:

- **Turbo Mode** - Fast development compilation
- **Image Optimization** - Automatic image optimization with Sharp
- **Bundle Analysis** - Built-in bundle analyzer
- **Static Generation** - Optimized static page generation

### Tailwind Configuration
Custom design system with:
- **Design Tokens** - Consistent spacing, colors, and typography
- **Component Classes** - Reusable utility classes
- **Responsive Design** - Mobile-first responsive breakpoints
- **Dark Mode Support** - Built-in theme switching

## 📊 Monitoring & Analytics

### Error Monitoring
- **Sentry Integration** - Comprehensive error tracking
- **Performance Monitoring** - Real-time performance metrics
- **User Session Tracking** - Anonymous usage analytics
- **Custom Error Boundaries** - Graceful error handling

### Development Tools
- **React Query Devtools** - Query inspection and debugging
- **TypeScript Strict Mode** - Enhanced type safety
- **ESLint Configuration** - Comprehensive code quality rules
- **Prettier Integration** - Consistent code formatting

## 🚀 Deployment Options

### Platform Support
- **Docker** - Containerized deployment
- **Vercel** - Optimized Next.js hosting
- **AWS** - Scalable cloud deployment
- **GitLab CI/CD** - Automated deployment pipelines

### Performance Optimizations
- **Code Splitting** - Automatic route-based splitting
- **Lazy Loading** - Component and image lazy loading
- **Caching Strategy** - Optimized caching with React Query
- **Bundle Optimization** - Tree shaking and minification

## 📄 Documentation

- **[Complete Documentation](./documentation.md)** - Comprehensive technical documentation
- **API Documentation** - Available at `/docs` when running locally
- **Type Definitions** - Comprehensive TypeScript types in `/src/types`

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes with proper TypeScript types
4. Run tests and linting (`npm run lint && npm run type-check`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### Code Standards
- **TypeScript First** - All new code must be properly typed
- **ESLint Compliance** - Follow established linting rules
- **Component Structure** - Follow established component patterns
- **Server Actions** - Use server actions for business logic
- **Error Handling** - Implement proper error boundaries

## 📞 Support

For support and inquiries:
- **Email**: fintech@bgsgroup.co.zm
- **Phone**: +260 211 255 910
- **Website**: [https://bgspayboss.com](https://bgspayboss.com)

## 📜 License

This project is proprietary software owned by Bridging Gap Solutions. See [LICENSE.txt](./LICENSE.txt) for details.

---

**Built with ❤️ by the PayBoss Team**

*Empowering businesses with cutting-edge payment solutions*