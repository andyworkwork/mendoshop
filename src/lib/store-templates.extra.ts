import type { StoreTemplate } from '@/lib/store-templates.generated'

type Extra = { id: string; name: string; description: string; primary: string; accent: string; background: string }

/** Rubros con portada ilustrada (scripts/generate-illustrated-banners.mjs), fuera de templates:sync. */
const EXTRAS: Extra[] = [
  { id: 'comida', name: 'Comida', description: 'Viandas y comidas', primary: '#b3261e', accent: '#3a1f14', background: '#f8f3ee' },
  { id: 'panaderia', name: 'Panadería', description: 'Panes, tortas y facturas', primary: '#8a5a24', accent: '#4a2f14', background: '#f7f2ea' },
  { id: 'cosmetica', name: 'Cosmética', description: 'Maquillaje y cuidado personal', primary: '#7a4b8c', accent: '#4b2b58', background: '#f8f4f9' },
  { id: 'hogar-y-deco', name: 'Hogar y deco', description: 'Todo para la casa', primary: '#3f5e5a', accent: '#2e3b39', background: '#f3f4f1' },
  { id: 'regalos', name: 'Regalos', description: 'Regalos y sorpresas', primary: '#b02a4c', accent: '#5a1730', background: '#fbf4f5' },
  { id: 'servicios', name: 'Servicios', description: 'Oficios y trabajos a pedido', primary: '#1d4e79', accent: '#16324d', background: '#f2f5f8' },
]

export const EXTRA_TEMPLATES: StoreTemplate[] = EXTRAS.map((t) => {
  const src = `/store-templates/ilustradas/${t.id}.webp`
  return {
    id: t.id,
    name: t.name,
    description: t.description,
    bannerSrc: src,
    carouselSrc: src,
    defaults: {
      templateId: t.id,
      primary: t.primary,
      accent: t.accent,
      productFrame: '#ffffff',
      titleColor: t.accent,
      background: 'light',
      backgroundColors: { light: t.background },
    },
  }
})
