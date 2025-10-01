/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['aetpndnekpnoijcatsvi.supabase.co', 'via.placeholder.com'],
    formats: ['image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
  },
  allowedDevOrigins: [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://192.168.1.12:3000'
  ],
};

module.exports = nextConfig;