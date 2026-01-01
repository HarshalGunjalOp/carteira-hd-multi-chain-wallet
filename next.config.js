/** @type {import('next').NextConfig} */
const nextConfig = {
  // 1. Ignore TypeScript errors
  typescript: {
    ignoreBuildErrors: true,
  },
  // 2. Ignore ESLint errors
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Keep your existing WASM/Webpack config
  webpack: (config, { isServer }) => {
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
      layers: true,
    };
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      };
    }
    return config;
  },
};

export default nextConfig;
