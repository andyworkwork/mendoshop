/** Generado por npm run templates:sync — no editar a mano. */
import type { ShopTheme } from '@/types/shop'

export type StoreTemplate = {
  id: string
  name: string
  description: string
  bannerSrc: string
  carouselSrc: string
  defaults: ShopTheme
}

export const STORE_TEMPLATES: StoreTemplate[] = [
  {
    "id": "accesorios-de-celular",
    "name": "Accesorios de celular",
    "description": "Fundas, cables y más",
    "bannerSrc": "/store-templates/accesorios-de-celular-1.webp",
    "carouselSrc": "/hero-carousel-2x/accesorios-de-celular-1.webp",
    "defaults": {
      "templateId": "accesorios-de-celular",
      "primary": "#2456c9",
      "accent": "#1b2a4a",
      "productFrame": "#ffffff",
      "titleColor": "#16213a",
      "background": "light",
      "backgroundColors": {
        "light": "#f3f5f9"
      }
    }
  },
  {
    "id": "alimento-de-mascota",
    "name": "Alimento de mascota",
    "description": "Alimentos y snacks",
    "bannerSrc": "/store-templates/alimento-de-mascota-1.webp",
    "carouselSrc": "/hero-carousel-2x/alimento-de-mascota-1.webp",
    "defaults": {
      "templateId": "alimento-de-mascota",
      "primary": "#a84b0c",
      "accent": "#1f4e4a",
      "productFrame": "#ffffff",
      "titleColor": "#1d3330",
      "background": "light",
      "backgroundColors": {
        "light": "#f2f5f3"
      }
    }
  },
  {
    "id": "bijuteria",
    "name": "Bijutería",
    "description": "Joyas y accesorios",
    "bannerSrc": "/store-templates/bijuteria-1.webp",
    "carouselSrc": "/hero-carousel-2x/bijuteria-1.webp",
    "defaults": {
      "templateId": "bijuteria",
      "primary": "#c6a15b",
      "accent": "#5e4718",
      "productFrame": "#fbf8f2",
      "titleColor": "#f1e6d0",
      "background": "solid",
      "backgroundColors": {
        "solid": "#17151a"
      }
    }
  },
  {
    "id": "deportivos",
    "name": "Deportivos",
    "description": "Artículos deportivos",
    "bannerSrc": "/store-templates/deportivos-1.webp",
    "carouselSrc": "/hero-carousel-2x/deportivos-1.webp",
    "defaults": {
      "templateId": "deportivos",
      "primary": "#c2410c",
      "accent": "#1c2733",
      "productFrame": "#ffffff",
      "titleColor": "#1c2733",
      "background": "light",
      "backgroundColors": {
        "light": "#f2f4f6"
      }
    }
  },
  {
    "id": "flores-de-limpiapipas",
    "name": "Flores de limpiapipas",
    "description": "Artesanías y manualidades",
    "bannerSrc": "/store-templates/flores-de-limpiapipas-1.webp",
    "carouselSrc": "/hero-carousel-2x/flores-de-limpiapipas-1.webp",
    "defaults": {
      "templateId": "flores-de-limpiapipas",
      "primary": "#f2c230",
      "accent": "#2a4a7f",
      "productFrame": "#ffffff",
      "titleColor": "#1f3660",
      "background": "light",
      "backgroundColors": {
        "light": "#eef3fa"
      }
    }
  },
  {
    "id": "manicura",
    "name": "Manicura",
    "description": "Belleza y uñas",
    "bannerSrc": "/store-templates/manicura-1.webp",
    "carouselSrc": "/hero-carousel-2x/manicura-1.webp",
    "defaults": {
      "templateId": "manicura",
      "primary": "#9d4a62",
      "accent": "#6b3245",
      "productFrame": "#ffffff",
      "titleColor": "#4a2433",
      "background": "light",
      "backgroundColors": {
        "light": "#faf3f3"
      }
    }
  },
  {
    "id": "plantas",
    "name": "Plantas",
    "description": "Verde y naturaleza",
    "bannerSrc": "/store-templates/plantas-1.webp",
    "carouselSrc": "/hero-carousel-2x/plantas-1.webp",
    "defaults": {
      "templateId": "plantas",
      "primary": "#2f6b45",
      "accent": "#234a33",
      "productFrame": "#ffffff",
      "titleColor": "#1e3a2a",
      "background": "light",
      "backgroundColors": {
        "light": "#f1f5ef"
      }
    }
  },
  {
    "id": "ropa",
    "name": "Ropa",
    "description": "Indumentaria y moda",
    "bannerSrc": "/store-templates/ropa-1.webp",
    "carouselSrc": "/hero-carousel-2x/ropa-1.webp",
    "defaults": {
      "templateId": "ropa",
      "primary": "#1f1f22",
      "accent": "#8a1c46",
      "productFrame": "#ffffff",
      "titleColor": "#1f1f22",
      "background": "light",
      "backgroundColors": {
        "light": "#f5f4f3"
      }
    }
  }
]

export const RUBRO_PRESET_OPTIONS = [
  "Accesorios de celular",
  "Alimento de mascota",
  "Bijutería",
  "Deportivos",
  "Flores de limpiapipas",
  "Manicura",
  "Plantas",
  "Ropa"
] as const
