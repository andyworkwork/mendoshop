import type { MetadataRoute } from 'next'
import { fetchSitemapShops } from '@/lib/public-directory-shops'
import { appBaseUrl, shopPublicUrl } from '@/lib/publicUrl'

/** Se arma en cada visita: las tiendas nuevas aparecen sin volver a publicar el sitio. */
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = appBaseUrl()
  const shops = await fetchSitemapShops()

  return [
    { url: base, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/precios`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/redes-y-video`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/promo`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/registro`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/privacidad`, changeFrequency: 'yearly', priority: 0.2 },
    ...shops.map((shop) => ({
      url: shopPublicUrl(shop.slug),
      lastModified: shop.updated_at,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
  ]
}
