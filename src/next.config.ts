import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  // Restarting server to fix HMR issue
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  // Adding this experimental flag can sometimes help with HMR issues in development.
  experimental: {
    serverComponentsExternalPackages: ['firebase-admin'],
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
        config.watchOptions = {
            poll: 1000,
            aggregateTimeout: 300,
        };
    }
    return config;
  },
};

export default nextConfig;
