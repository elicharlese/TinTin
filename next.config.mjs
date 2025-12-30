/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    // Enable optimization for better performance
    formats: ['image/webp', 'image/avif'],
  },
  experimental: {
    optimizeCss: true,
  },
  // TinTin specific configuration
  poweredByHeader: false,
  generateEtags: false,
  compress: true,
  trailingSlash: false,
}

export default nextConfig