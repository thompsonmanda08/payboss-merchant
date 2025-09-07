# Installation & Setup

This guide will help you set up the PayBoss Merchant Portal development environment.

## Prerequisites

- **Node.js** >= 18.0.0
- **npm**, **yarn**, or **bun** package manager
- **Git** for version control

## Installation Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd payboss-merchant
```

### 2. Install Dependencies

Using npm:
```bash
npm install
```

Using yarn:
```bash
yarn install
```

Using bun:
```bash
bun install
```

### 3. Environment Configuration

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

### 4. Start Development Server

```bash
npm run dev
# or
yarn dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Verification

1. Navigate to `http://localhost:3000`
2. You should see the PayBoss login page
3. Check the browser console for any errors
4. Verify API connectivity by attempting to log in (if you have valid credentials)

## Next Steps

- [Environment Configuration](./environment.md) - Detailed environment setup
- [Development Workflow](./development.md) - Development best practices
- [Project Structure](../architecture/project-structure.md) - Understanding the codebase

## Troubleshooting

### Common Issues

**Port 3000 already in use:**
```bash
# Kill process on port 3000
npx kill-port 3000
# Or use different port
npm run dev -- -p 3001
```

**Node modules issues:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

**TypeScript errors:**
```bash
# Run type checking
npm run type-check
```

### Getting Help

- Check the [GitHub Issues](https://github.com/your-org/payboss-merchant/issues)
- Contact support: fintech@bgsgroup.co.zm
- Join our developer community