/** @type {import('next').NextConfig} */
const nextConfig = {
  // Habilitar standalone output para Docker y AWS App Runner
  output: 'standalone',
  
  // Configuración de imágenes
  images: {
    domains: ['cdn.flow.com.ar'], // CDN for content thumbnails
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.flow.com.ar',
      },
      {
        protocol: 'https',
        hostname: '**.amazonaws.com',
      },
    ],
  },
  
  // Configuración de ISR
  experimental: {
    isrMemoryCacheSize: 50 * 1024 * 1024, // 50MB
  },
}

module.exports = nextConfig
