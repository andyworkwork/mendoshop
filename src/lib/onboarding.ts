import { STORE_TEMPLATES } from '@/lib/store-templates'
import type { CategoryIconId } from '@/lib/category-icons'

export const ONBOARDING_PATH = '/dashboard/empezar'

export type OnboardingStep = 'diseno' | 'producto' | 'listo'

type RubroStarter = { category: string; icon: CategoryIconId; product: string }

/** Sugerencias para el primer producto según el rubro (id de plantilla). */
const STARTERS: Record<string, RubroStarter> = {
  'accesorios-de-celular': { category: 'Fundas', icon: 'phone', product: 'Funda transparente' },
  'alimento-de-mascota': { category: 'Alimentos', icon: 'pet', product: 'Alimento para perro 15 kg' },
  bijuteria: { category: 'Aros', icon: 'gem', product: 'Aros dorados' },
  deportivos: { category: 'Calzado', icon: 'zapatilla', product: 'Zapatillas running' },
  'flores-de-limpiapipas': { category: 'Ramos', icon: 'flower', product: 'Ramo de tulipanes' },
  manicura: { category: 'Uñas', icon: 'una', product: 'Esmaltado semipermanente' },
  plantas: { category: 'Plantas de interior', icon: 'plant', product: 'Suculenta en maceta' },
  ropa: { category: 'Remeras', icon: 'shirt', product: 'Remera básica' },
  comida: { category: 'Platos', icon: 'food', product: 'Hamburguesa completa' },
  panaderia: { category: 'Panes', icon: 'pan', product: 'Docena de medialunas' },
  cosmetica: { category: 'Maquillaje', icon: 'beauty', product: 'Labial mate' },
  'hogar-y-deco': { category: 'Decoración', icon: 'hogar', product: 'Florero de cerámica' },
  regalos: { category: 'Regalos', icon: 'gift', product: 'Caja de regalo' },
  servicios: { category: 'Servicios', icon: 'servicio', product: 'Visita a domicilio' },
}

const DEFAULT_STARTER: RubroStarter = { category: 'Productos', icon: 'tag', product: 'Nombre de tu producto' }

/** Sin mayúsculas ni tildes: hay tiendas guardadas como "Bijuteria". */
function normalizeRubro(value: string): string {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase()
}

/** Plantilla que corresponde al rubro que eligió el comercio, si hay una. */
export function templateIdForRubro(rubro: string | null | undefined): string | null {
  const wanted = normalizeRubro(rubro ?? '')
  if (!wanted) return null
  return STORE_TEMPLATES.find((t) => normalizeRubro(t.name) === wanted)?.id ?? null
}

export function starterForTemplate(templateId: string | null | undefined): RubroStarter {
  return (templateId && STARTERS[templateId]) || DEFAULT_STARTER
}

/** La base crea las tiendas con la plantilla `minimal`: otra distinta ya es una elección. */
export function isDesignChosen(templateId: string, savedBefore: boolean): boolean {
  return savedBefore || templateId !== 'minimal'
}
