export type { StoreTemplate } from '@/lib/store-templates.generated'

import { EXTRA_TEMPLATES } from '@/lib/store-templates.extra'
import { STORE_TEMPLATES as PHOTO_TEMPLATES } from '@/lib/store-templates.generated'

/** Las de foto van primero: el carrusel de la home toma las primeras. */
export const STORE_TEMPLATES = [...PHOTO_TEMPLATES, ...EXTRA_TEMPLATES]

export const RUBRO_PRESET_OPTIONS: readonly string[] = STORE_TEMPLATES.map((t) => t.name).sort((a, b) =>
  a.localeCompare(b, 'es-AR'),
)

const byId = new Map(STORE_TEMPLATES.map((t) => [t.id, t]))

export function getStoreTemplate(templateId: string) {
  return byId.get(templateId)
}

export function getStoreTemplateOrDefault(templateId: string) {
  return byId.get(templateId) ?? STORE_TEMPLATES[0]!
}

const BRAND_BANNER_BY_TEMPLATE: Record<string, string> = {
  minimal: '/mendoshop-logo.png',
}

/** Banner de plantilla o null si es tema legacy sin imagen. */
export function templateBannerSrc(templateId: string): string | null {
  if (BRAND_BANNER_BY_TEMPLATE[templateId]) return BRAND_BANNER_BY_TEMPLATE[templateId]
  const tpl = byId.get(templateId)
  if (tpl) return tpl.bannerSrc
  const withSuffix = byId.get(`${templateId}-1`)
  return withSuffix?.bannerSrc ?? null
}

export { HERO_CAROUSEL_SLIDES } from '@/lib/hero-carousel-slides.generated'
