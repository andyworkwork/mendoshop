import type { MetadataRoute } from 'next'
import { appBaseUrl } from '@/lib/publicUrl'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/dashboard', '/api/', '/auth/', '/registro/completar', '/actualizar-contrasena'],
    },
    sitemap: `${appBaseUrl()}/sitemap.xml`,
  }
}
