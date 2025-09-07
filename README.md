# PayBoss Merchant Portal

[![Next.js](https://img.shields.io/badge/Next.js-15.4.6-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.1.1-blue)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-blue)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.1.12-38bdf8)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-Proprietary-red)](./LICENSE.txt)

**PayBoss** is a comprehensive merchant payment management platform designed to help businesses efficiently manage their financial inflows and outflows. Built with cutting-edge technologies, it provides a robust solution for payment processing, transaction management, workspace collaboration, and financial reporting.

## 🌟 Key Features

- **Multi-Tenant Workspace Management** - Collaborative workspace environment with role-based access control
- **Payment Processing** - Support for multiple payment methods including mobile money, bank cards, and direct transfers  
- **Bulk Transaction Management** - CSV-based bulk payment processing with validation and approval workflows
- **Invoice Generation** - Professional invoice creation with public payment links
- **Financial Reporting** - Comprehensive analytics dashboard with exportable reports
- **KYC Compliance** - Document management and verification workflow
- **JWT-Based Authentication** - Secure token-based authentication with automatic refresh
- **Real-time Transaction Tracking** - Live status monitoring and notifications

> 📖 **Detailed Features**: See the complete feature documentation in [docs/features/](./docs/features/)

## 🗂️ Project Structure

Core project structure organized by Next.js App Router conventions:

- **`src/app/`** - Next.js App Router with server actions, route handlers, and page components
- **`src/components/`** - Reusable UI components organized by complexity and purpose  
- **`src/context/`** - Zustand state stores for client-side state management
- **`src/hooks/`** - Custom React hooks for business logic and UI state
- **`src/lib/`** - Utilities, configurations, and helper functions
- **`src/types/`** - TypeScript type definitions for the entire application
- **`middleware.ts`** - Route protection and session validation

> 🏗️ **Detailed Architecture**: See the complete project structure in [docs/architecture/project-structure.md](./docs/architecture/project-structure.md)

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

> 📚 **Tech Stack Details**: Complete technology documentation in [docs/getting-started/](./docs/getting-started/)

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
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint and Prettier
npm run type-check       # Run TypeScript type checking
```

> ⚙️ **Development Guide**: Complete setup and workflow in [docs/getting-started/development.md](./docs/getting-started/development.md)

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

> 🐳 **Deployment Guide**: Complete deployment documentation in [docs/deployment/](./docs/deployment/)

## 📄 Documentation

- **[📚 Complete Documentation](./docs/)** - Comprehensive technical documentation
  - [Getting Started](./docs/getting-started/) - Installation, environment setup, and development workflow
  - [Architecture](./docs/architecture/) - Project structure, authentication, and state management
  - [Features](./docs/features/) - Detailed feature documentation and implementation guides
  - [API](./docs/api/) - Server actions, route handlers, and integrations
  - [Components](./docs/components/) - UI component documentation
  - [Deployment](./docs/deployment/) - Docker, production setup, and performance optimization
- **[API Documentation](http://localhost:3000/docs)** - Available when running locally
- **[Type Definitions](./src/types/)** - Comprehensive TypeScript types

## 🤝 Contributing

We welcome contributions! Please see our [development workflow guide](./docs/getting-started/development.md) for detailed instructions.

**Quick Start:**
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Run `npm run lint && npm run type-check` before committing
4. Open a Pull Request with a clear description

> 💻 **Development Guide**: See [docs/getting-started/development.md](./docs/getting-started/development.md) for complete development standards and workflow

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