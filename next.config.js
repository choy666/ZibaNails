/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  // Evitar prerender de páginas que requieren DB durante build
  output: 'standalone',
}

module.exports = nextConfig
