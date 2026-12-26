import { SHARED_CART_MAX_UNIT_PRICE } from '@/lib/shared-cart-limits'

export const PRICE_HELP = 'Escribí un precio en pesos, por ejemplo 8500, 8.500 u 8.500,50.'

/**
 * Interpreta un precio escrito a la argentina: punto para miles, coma para decimales.
 * Devuelve null si está vacío, es ambiguo (ej. "8,500") o supera el máximo que acepta el carrito.
 */
export function parsePriceArs(input: string): number | null {
  const s = input.replace(/[\s$]/g, '')
  let normalized: string
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) {
    normalized = s.replace(/\./g, '').replace(',', '.')
  } else if (/^\d+([.,]\d{1,2})?$/.test(s)) {
    normalized = s.replace(',', '.')
  } else {
    return null
  }
  const n = Number(normalized)
  return n <= SHARED_CART_MAX_UNIT_PRICE ? n : null
}

/** Valor inicial de un campo de precio (coma decimal, sin separador de miles). */
export function priceToInput(price: number): string {
  return String(price).replace('.', ',')
}
