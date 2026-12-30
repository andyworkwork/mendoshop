import type { NextConfig } from 'next'

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1'],
  turbopack: {
    root: import.meta.dirname,
  },
  async headers() {
    return [
      {
        // Queda un año en el navegador: si cambia un video, hay que cambiarle el nombre (-v2, -v3…).
        source: '/video/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ]
  },
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1536, 1920, 2048],
    qualities: [75, 85, 92],
    ...(supabaseHost
      ? {
          remotePatterns: [
            {
              protocol: 'https' as const,
              hostname: supabaseHost,
              pathname: '/storage/v1/object/public/shop-images/**',
            },
            {
              protocol: 'https' as const,
              hostname: supabaseHost,
              pathname: '/storage/v1/render/image/public/shop-images/**',
            },
          ],
          formats: ['image/avif', 'image/webp'],
        }
      : {}),
  },
}

export default nextConfig
