import type { Metadata } from 'next'
import { flattenCatalogProducts } from '@/lib/featured-products'
import type { CategoryRow } from '@/types/catalog'
import type { ShopRow } from '@/types/shop'
import { containsEmail } from '@/lib/sanitize'
import { appBaseUrl, getPublicUrlFromPath, shopPublicUrl } from '@/lib/publicUrl'

/** Vista previa al compartir links (WhatsApp, Instagram, etc.). */
export const MENDOSHOP_OG_IMAGE = {
  url: '/og-mendoshop.png',
  width: 1200,
  height: 630,
  alt: 'Mendoshop — tu tienda online en minutos, con pedidos por WhatsApp',
} as const

/**
 * SEO = cómo Google y WhatsApp muestran tu link al compartirlo.
 * title = título de la pestaña; description = texto bajo el link; openGraph = vista previa con imagen.
 */
export function shopMetadata(shop: ShopRow): Metadata {
  const title = shop.seo_title?.trim() || `${shop.name} | Mendoshop`
  const description =
    shop.seo_description?.trim() ||
    shop.description?.trim() ||
    `Catálogo de ${shop.name} en Mendoshop. Pedí por WhatsApp.`

  const url = shopPublicUrl(shop.slug)
  const image = getPublicUrlFromPath(shop.banner_path) ?? getPublicUrlFromPath(shop.logo_path)

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      siteName: 'Mendoshop',
      locale: 'es_AR',
      type: 'website',
      ...(image ? { images: [{ url: image, width: 1200, height: 630, alt: shop.name }] } : {}),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
    alternates: { canonical: url },
    // Evita que un correo personal usado como nombre termine en los buscadores.
    ...(containsEmail(shop.name) ? { robots: { index: false } } : {}),
  }
}

/** Título, descripción y vista previa propios de cada página pública. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string
  description: string
  path: string
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: 'Mendoshop',
      locale: 'es_AR',
      type: 'website',
      images: [MENDOSHOP_OG_IMAGE],
    },
    twitter: { card: 'summary_large_image', title, description, images: [MENDOSHOP_OG_IMAGE.url] },
  }
}

export function siteJsonLd() {
  const base = appBaseUrl()
  return {
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${base}/#organization`,
        name: 'Mendoshop',
        url: base,
        logo: `${base}/mendoshop-logo.png`,
        description: 'Tiendas online para emprendedores de Mendoza',
        areaServed: { '@type': 'Country', name: 'Argentina' },
      },
      {
        '@type': 'WebSite',
        name: 'Mendoshop',
        url: base,
        inLanguage: 'es-AR',
        publisher: { '@id': `${base}/#organization` },
      },
    ],
  }
}

export function shopJsonLd(shop: ShopRow, categories: CategoryRow[]) {
  const url = shopPublicUrl(shop.slug)
  const image = getPublicUrlFromPath(shop.banner_path) ?? getPublicUrlFromPath(shop.logo_path)
  const links = [shop.instagram_url, shop.tiktok_url, shop.website_url].filter(Boolean)
  const products = flattenCatalogProducts(categories)
    .filter((p) => p.active && Number(p.price) > 0)
    .slice(0, 50)

  return {
    '@type': 'OnlineStore',
    name: shop.name,
    url,
    ...(shop.description ? { description: shop.description } : {}),
    ...(image ? { image } : {}),
    ...(links.length > 0 ? { sameAs: links } : {}),
    ...(products.length > 0
      ? {
          makesOffer: products.map((p) => ({
            '@type': 'Offer',
            price: Number(p.price),
            priceCurrency: 'ARS',
            itemOffered: {
              '@type': 'Product',
              name: p.name,
              ...(p.image_path ? { image: getPublicUrlFromPath(p.image_path) } : {}),
            },
          })),
        }
      : {}),
  }
}

export const SITE_METADATA: Metadata = {
  metadataBase: new URL(appBaseUrl()),
  title: 'Mendoshop | Tiendas online de Mendoza',
  description:
    'Creá tu tienda online en minutos. Catálogo, fotos optimizadas, plantillas y pedidos por WhatsApp.',
  openGraph: {
    title: 'Mendoshop',
    description: 'Tiendas online para emprendedores de Mendoza',
    locale: 'es_AR',
    type: 'website',
    images: [MENDOSHOP_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mendoshop',
    description: 'Tiendas online para emprendedores de Mendoza',
    images: [MENDOSHOP_OG_IMAGE.url],
  },
}
