/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@aijianli/shared', '@aijianli/ui'],
  images: {
    domains: ['cdn.resumeai.pro'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/user/:path*',
        destination: 'http://localhost:3001/api/:path*',
      },
      {
        source: '/api/resume/:path*',
        destination: 'http://localhost:3002/api/:path*',
      },
      {
        source: '/api/payment/:path*',
        destination: 'http://localhost:3003/api/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
