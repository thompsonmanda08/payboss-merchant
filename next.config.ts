import { withSentryConfig } from '@sentry/nextjs';
import withBundleAnalyzer from '@next/bundle-analyzer';
import { NextConfig } from 'next';

const isDevelopment =
  process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test';

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const nextConfig = {
  output: 'standalone',
  assetPrefix: process.env.SERVER_URL || process.env.NEXT_PUBLIC_SERVER_URL,
  compress: false, // Disable compression - let reverse proxy handle it
  outputFileTracingRoot: process.cwd(), // Container-specific settings
  // Enable SWC minification (faster, smaller)
  swcMinify: true,

  typescript: {
    ignoreBuildErrors: !isDevelopment,
  },

  devIndicators: {
    autoPrerender: false,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'http',
        hostname: String(
          process.env.SERVER_URL ||
            process.env.NEXT_PUBLIC_SERVER_URL ||
            'http://localhost:3000',
        ),
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'bgspayboss.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  turbopack: {
    rules: {
      // "*.svg": {
      //   loaders: ["@svgr/webpack"],
      //   as: "*.js",
      // },
    },
  },

  experimental: {
    // Disable SWC transforms that might force HTTPS
    forceSwcTransforms: false, //Disabled
    serverActions: {
      enabled: true,
      bodySizeLimit: process.env.MAX_FILE_SIZE_LIMIT || '60mb',
      allowedOrigins: ['bgspayboss.com', '*.bgspayboss.com'],
    },

    optimizePackageImports: ['lucide-react'], // Optimize chunk splitting
  },

  // Updated webpack config to address the serialization warning
  webpack: (config, { dev, isServer }) => {
    // Configure cache properly to avoid serialization warnings
    if (!dev) {
      config.cache = {
        type: 'filesystem',
        compression: 'gzip',
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
        // This helps with large string serialization
        store: 'pack',
        buildDependencies: {
          config: [__filename],
        },
      };
    }

    if (!isServer) {
      config.optimization.splitChunks = {
        chunks: 'all',
        maxSize: 244000, // Reduce max size to avoid large string serialization
        cacheGroups: {
          default: false,
          vendors: false,
          vendor: {
            name: 'vendor',
            chunks: 'all',
            test: /node_modules/,
            priority: 20,
            maxSize: 244000, // Keep chunks smaller
          },
          common: {
            name: 'common',
            minChunks: 2,
            chunks: 'all',
            priority: 10,
            reuseExistingChunk: true,
            enforce: true,
            maxSize: 244000, // Keep chunks smaller
          },
        },
      };
    }
    return config;
  },

  // Ensure static files use HTTP
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: 'upgrade-insecure-requests; block-all-mixed-content',
          },
        ],
      },
      {
        source: '/_next/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
          {
            key: 'Content-Encoding',
            value: 'identity', // Disable chunked encoding for static files
          },
        ],
      },
      {
        source: '/_next/static/media/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
          {
            key: 'Content-Type',
            value: 'font/ttf',
          },
          // Force proper content encoding
          {
            key: 'Content-Encoding',
            value: 'identity',
          },
        ],
      },
    ];
  },
} as NextConfig;

const sentryConfig = withSentryConfig(nextConfig, {
  // For all available options, see:
  // https://www.npmjs.com/package/@sentry/webpack-plugin#options

  org: 'sentry',
  project: isDevelopment ? 'merchant-web-portal' : 'prod-merchant-web-portal',
  sentryUrl: isDevelopment
    ? process.env.SENTRY_DEV_URL
    : process.env.SENTRY_URL,
  authToken: isDevelopment
    ? process.env.SENTRY_DEV_AUTH_TOKEN
    : process.env.SENTRY_AUTH_TOKEN,

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  tunnelRoute: '/monitoring',

  reactComponentAnnotation: {
    enabled: true,
  },

  // Automatically tree-shake Sentry logger statements to reduce bundle size
  disableLogger: true,

  automaticVercelMonitors: true,
});

// Apply bundle analyzer wrapper properly with ES modules
export default bundleAnalyzer(sentryConfig);
