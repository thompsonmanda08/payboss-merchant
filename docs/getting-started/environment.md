# Environment Configuration

This guide provides detailed information about environment variables and configuration options for the PayBoss Merchant Portal.

## Environment Files

### Development Environment (`.env.local`)

```env
# ===========================
# AUTHENTICATION
# ===========================
# Secret key for JWT token signing and encryption
# Must be at least 32 characters long
NEXT_PUBLIC_AUTH_SECRET=your-super-secret-32-character-key
AUTH_SECRET=your-super-secret-32-character-key

# ===========================
# API CONFIGURATION
# ===========================
# Backend API base URL
API_BASE_URL=https://api-dev.payboss.com
NEXT_PUBLIC_API_URL=https://api-dev.payboss.com

# ===========================
# POCKETBASE CONFIGURATION
# ===========================
# PocketBase instance for file storage
POCKETBASE_URL=https://pocketbase-dev.payboss.com

# ===========================
# MONITORING & ANALYTICS
# ===========================
# Sentry configuration for error tracking (optional)
SENTRY_DSN=https://your-sentry-dsn@o123456.ingest.sentry.io/123456
NEXT_PUBLIC_SENTRY_DSN=https://your-public-sentry-dsn@o123456.ingest.sentry.io/123456

# ===========================
# ENVIRONMENT
# ===========================
NODE_ENV=development
NEXT_PUBLIC_ENVIRONMENT=development
```

### Production Environment (`.env.production`)

```env
# ===========================
# AUTHENTICATION
# ===========================
NEXT_PUBLIC_AUTH_SECRET=your-production-secret-key
AUTH_SECRET=your-production-secret-key

# ===========================
# API CONFIGURATION
# ===========================
API_BASE_URL=https://api.payboss.com
NEXT_PUBLIC_API_URL=https://api.payboss.com

# ===========================
# POCKETBASE CONFIGURATION
# ===========================
POCKETBASE_URL=https://pocketbase.payboss.com

# ===========================
# MONITORING & ANALYTICS
# ===========================
SENTRY_DSN=https://your-production-sentry-dsn@o123456.ingest.sentry.io/123456
NEXT_PUBLIC_SENTRY_DSN=https://your-production-sentry-dsn@o123456.ingest.sentry.io/123456

# ===========================
# ENVIRONMENT
# ===========================
NODE_ENV=production
NEXT_PUBLIC_ENVIRONMENT=production
```

## Environment Variable Reference

### Authentication Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_AUTH_SECRET` | ✅ | Public auth secret for client-side operations |
| `AUTH_SECRET` | ✅ | Server-side auth secret for JWT signing |

**Security Note**: Use strong, randomly generated secrets in production. Never commit secrets to version control.

### API Configuration

| Variable | Required | Description |
|----------|----------|-------------|
| `API_BASE_URL` | ✅ | Backend API base URL for server-side requests |
| `NEXT_PUBLIC_API_URL` | ✅ | Backend API URL for client-side requests |

### External Services

| Variable | Required | Description |
|----------|----------|-------------|
| `POCKETBASE_URL` | ✅ | PocketBase instance URL for file storage |
| `SENTRY_DSN` | ❌ | Sentry DSN for server-side error tracking |
| `NEXT_PUBLIC_SENTRY_DSN` | ❌ | Sentry DSN for client-side error tracking |

### Environment Indicators

| Variable | Required | Description |
|----------|----------|-------------|
| `NODE_ENV` | ✅ | Node.js environment (`development`, `production`, `test`) |
| `NEXT_PUBLIC_ENVIRONMENT` | ❌ | Application environment indicator |

## Configuration Files

### Next.js Configuration (`next.config.mjs`)

The application uses environment variables in Next.js configuration:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
  experimental: {
    turbo: {
      rules: {
        // Turbo configuration
      }
    }
  }
};

export default nextConfig;
```

### TypeScript Configuration (`tsconfig.json`)

Environment types are defined for TypeScript support:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

## Environment Validation

The application includes environment validation logic:

```typescript
// lib/config.ts
export const config = {
  auth: {
    secret: process.env.AUTH_SECRET!,
    publicSecret: process.env.NEXT_PUBLIC_AUTH_SECRET!,
  },
  api: {
    baseUrl: process.env.API_BASE_URL!,
    publicUrl: process.env.NEXT_PUBLIC_API_URL!,
  },
  pocketbase: {
    url: process.env.POCKETBASE_URL!,
  },
};

// Validate required environment variables
const requiredEnvVars = [
  'AUTH_SECRET',
  'NEXT_PUBLIC_AUTH_SECRET',
  'API_BASE_URL',
  'NEXT_PUBLIC_API_URL',
  'POCKETBASE_URL',
];

requiredEnvVars.forEach((envVar) => {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
});
```

## Development vs Production

### Development Features
- Hot reloading enabled
- Source maps generated
- Detailed error messages
- Development-only middleware
- Relaxed CORS policies

### Production Optimizations
- Code minification and compression
- Static site generation where possible
- Image optimization
- Bundle analysis and tree shaking
- Secure headers and HTTPS enforcement

## Docker Environment

For Docker deployments, use environment files:

```dockerfile
# Dockerfile
FROM node:18-alpine
# ... other instructions

# Copy environment file
COPY .env.production .env.local

# Or use build args
ARG API_BASE_URL
ENV API_BASE_URL=$API_BASE_URL
```

## Security Best Practices

1. **Never commit secrets** to version control
2. **Use different secrets** for each environment
3. **Rotate secrets regularly** in production
4. **Use environment-specific URLs** to prevent data leaks
5. **Enable HTTPS** in production environments
6. **Validate environment variables** at startup

## Troubleshooting

### Common Issues

**Missing environment variables:**
```bash
Error: Missing required environment variable: AUTH_SECRET
```
Solution: Add the missing variable to your `.env.local` file.

**Invalid API URLs:**
```bash
TypeError: Failed to fetch
```
Solution: Verify your API URLs are correct and accessible.

**Authentication failures:**
```bash
JsonWebTokenError: invalid signature
```
Solution: Ensure `AUTH_SECRET` matches between frontend and backend.

## Next Steps

- [Development Workflow](./development.md) - Development best practices
- [Authentication System](../architecture/authentication.md) - Understanding authentication flow
- [API Documentation](../api/server-actions.md) - API integration details