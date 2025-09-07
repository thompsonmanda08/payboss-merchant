# Development Workflow

This guide outlines the development workflow, best practices, and tools for contributing to the PayBoss Merchant Portal.

## Development Scripts

### Available Commands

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

### Development Server

Start the development server with hot reloading:

```bash
npm run dev
```

Features:
- **Turbo Mode**: Fast compilation and hot reloading
- **TypeScript**: Real-time type checking
- **Auto-refresh**: Automatic browser refresh on changes
- **Error overlay**: In-browser error reporting

## Code Standards

### TypeScript Guidelines

1. **Type Everything**: All new code must be properly typed
2. **Strict Mode**: Use TypeScript strict mode settings
3. **Interface over Type**: Prefer interfaces for object shapes
4. **Generic Constraints**: Use generic constraints appropriately

```typescript
// Good
interface UserProfile {
  id: string;
  name: string;
  email: string;
  permissions: Permission[];
}

// Avoid
const userProfile: any = {
  id: "123",
  name: "John",
  // ... missing types
};
```

### React Component Standards

1. **Functional Components**: Use function components with hooks
2. **Props Interface**: Define interfaces for component props
3. **Error Boundaries**: Implement error boundaries for critical components
4. **Memoization**: Use `memo`, `useMemo`, `useCallback` appropriately

```typescript
// Component structure
interface ComponentProps {
  title: string;
  onAction: (id: string) => void;
}

export const Component: React.FC<ComponentProps> = ({ title, onAction }) => {
  const [state, setState] = useState<ComponentState>({});
  
  const handleClick = useCallback(() => {
    onAction(state.id);
  }, [onAction, state.id]);

  return (
    <div>
      {/* Component JSX */}
    </div>
  );
};
```

### Server Actions Standards

1. **Error Handling**: Use consistent error handling patterns
2. **Type Safety**: Properly type inputs and outputs
3. **Authentication**: Always validate authentication where required
4. **Logging**: Include appropriate logging for debugging

```typescript
'use server';

export async function createUser(
  userData: CreateUserRequest
): Promise<APIResponse<User>> {
  try {
    // Validate authentication
    const session = await getServerSession();
    if (!session) {
      return errorResponse('Authentication required');
    }

    // Validate input
    if (!userData.email || !userData.name) {
      return errorResponse('Required fields missing');
    }

    // Business logic
    const response = await authenticatedApiClient({
      url: 'users',
      method: 'POST',
      data: userData,
    });

    return successResponse(response.data, 'User created successfully');
  } catch (error) {
    return handleError(error, 'POST | CREATE_USER', 'users');
  }
}
```

## File Organization

### Directory Structure

Follow the established directory structure:

```
src/
├── app/                  # Next.js App Router
│   ├── _actions/         # Server actions by domain
│   ├── (auth)/          # Authentication routes
│   ├── (external)/      # Public routes  
│   ├── dashboard/       # Protected workspace routes
│   └── api/             # API route handlers
├── components/          # Reusable components
│   ├── base/            # Basic UI components
│   ├── elements/        # Complex UI elements
│   ├── forms/           # Form components
│   ├── modals/          # Modal dialogs
│   └── ui/              # UI primitives
├── context/             # Zustand stores
├── hooks/               # Custom React hooks
├── lib/                 # Utilities & configuration
├── types/               # TypeScript definitions
└── middleware.ts        # Next.js middleware
```

### Naming Conventions

1. **Files**: Use kebab-case for files (`user-profile.tsx`)
2. **Components**: Use PascalCase for components (`UserProfile`)
3. **Functions**: Use camelCase for functions (`getUserProfile`)
4. **Constants**: Use UPPER_SNAKE_CASE (`API_BASE_URL`)
5. **Types/Interfaces**: Use PascalCase (`UserSession`)

### Import Organization

Organize imports in the following order:

```typescript
// 1. React and Next.js imports
import React from 'react';
import { NextRequest, NextResponse } from 'next/server';

// 2. Third-party libraries
import { toast } from 'react-hot-toast';
import { useQuery } from '@tanstack/react-query';

// 3. Internal imports (absolute paths)
import { Button } from '@/components/ui/button';
import { getUserSession } from '@/lib/session';
import { AuthStoreType } from '@/types/stores';

// 4. Relative imports
import './component.css';
```

## State Management

### Zustand Store Patterns

1. **Store Separation**: Separate stores by domain
2. **Action Methods**: Include action methods in store
3. **Error Handling**: Consistent error handling across stores
4. **Loading States**: Include loading states for async operations

```typescript
import { create } from 'zustand';

interface FeatureStore {
  // State
  data: FeatureData[];
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchData: () => Promise<void>;
  updateItem: (id: string, updates: Partial<FeatureData>) => void;
  reset: () => void;
}

export const useFeatureStore = create<FeatureStore>((set, get) => ({
  // Initial state
  data: [],
  loading: false,
  error: null,
  
  // Actions
  fetchData: async () => {
    set({ loading: true, error: null });
    try {
      const response = await fetchFeatureData();
      set({ data: response.data, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },
  
  updateItem: (id, updates) => {
    set((state) => ({
      data: state.data.map(item => 
        item.id === id ? { ...item, ...updates } : item
      )
    }));
  },
  
  reset: () => set({ data: [], loading: false, error: null }),
}));
```

## Testing Strategy

### Unit Testing

```bash
# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Component Testing

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '@/components/ui/button';

describe('Button Component', () => {
  it('renders button with text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('handles click events', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### Server Action Testing

```typescript
import { createUser } from '@/app/_actions/user-actions';

jest.mock('@/lib/session', () => ({
  getServerSession: () => Promise.resolve({ accessToken: 'valid-token' }),
}));

describe('User Actions', () => {
  it('creates user successfully', async () => {
    const userData = {
      name: 'John Doe',
      email: 'john@example.com',
    };

    const result = await createUser(userData);
    
    expect(result.success).toBe(true);
    expect(result.data).toHaveProperty('id');
  });
});
```

## Git Workflow

### Branch Strategy

1. **Main Branch**: `main` - Production-ready code
2. **Feature Branches**: `feature/feature-name` - New features
3. **Bug Fixes**: `fix/bug-description` - Bug fixes
4. **Hotfixes**: `hotfix/critical-fix` - Critical production fixes

### Commit Standards

Use conventional commit messages:

```bash
# Feature
git commit -m "feat: add user profile management"

# Bug fix
git commit -m "fix: resolve authentication token refresh issue"

# Documentation
git commit -m "docs: update API documentation"

# Refactor
git commit -m "refactor: improve error handling in server actions"

# Style
git commit -m "style: format code with prettier"
```

### Pull Request Process

1. **Create Feature Branch**:
   ```bash
   git checkout -b feature/new-feature
   ```

2. **Make Changes**: Follow coding standards and add tests

3. **Run Quality Checks**:
   ```bash
   npm run lint:format
   npm run type-check
   npm run test
   ```

4. **Commit Changes**:
   ```bash
   git add .
   git commit -m "feat: implement new feature"
   ```

5. **Push and Create PR**:
   ```bash
   git push origin feature/new-feature
   ```

6. **Code Review**: Address feedback and make necessary changes

7. **Merge**: Squash and merge when approved

## Debugging

### Development Tools

1. **React Developer Tools**: Browser extension for React debugging
2. **Next.js Inspector**: Built-in Next.js debugging tools
3. **TypeScript Compiler**: Real-time type checking
4. **Sentry**: Error tracking and performance monitoring

### Common Debugging Scenarios

**Server Action Debugging**:
```typescript
export async function debugAction() {
  console.log('Action called'); // Server console
  
  try {
    const result = await apiCall();
    console.log('API result:', result);
    return result;
  } catch (error) {
    console.error('Action error:', error);
    throw error;
  }
}
```

**State Management Debugging**:
```typescript
const useFeatureStore = create<FeatureStore>((set, get) => ({
  updateState: (newState) => {
    console.log('Previous state:', get());
    set(newState);
    console.log('New state:', get());
  },
}));
```

## Performance Optimization

### Code Splitting

```typescript
// Dynamic imports for heavy components
const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <div>Loading...</div>,
});
```

### Image Optimization

```typescript
import Image from 'next/image';

export const OptimizedImage = () => (
  <Image
    src="/hero-image.jpg"
    alt="Hero"
    width={800}
    height={600}
    priority // Above the fold
    placeholder="blur"
    blurDataURL="data:image/jpeg;base64,..."
  />
);
```

### Bundle Analysis

```bash
# Analyze bundle size
npm run build:analyze
```

## Next Steps

- [Architecture Overview](../architecture/project-structure.md) - Understanding the codebase
- [Authentication System](../architecture/authentication.md) - Authentication implementation
- [API Documentation](../api/server-actions.md) - API integration guide