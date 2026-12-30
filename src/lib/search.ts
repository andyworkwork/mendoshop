export type ProductSearchResult = {
  id: string
  name: string
  price: number
  image_path: string | null
  image_focus_x: number
  image_focus_y: number
  updated_at: string
  shop_slug: string
  shop_name: string
}

const STOP_WORDS = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'para', 'con', 'en', 'un', 'una', 'y'])

/** Minúsculas y sin acentos. */
function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

/** "anillos" → "anillo", "flores" → "flor": así el plural también encuentra el singular. */
function singular(word: string): string {
  if (word.length < 5) return word.length === 4 ? word.replace(/s$/, '') : word
  return word.replace(/(?<=[lrndj])es$|s$/, '')
}

/** Palabras a buscar, sin acentos, sin conectores y en singular (hasta 5). */
export function searchTerms(query: string): string[] {
  const words = normalizeText(query.slice(0, 80)).split(/[^a-z0-9]+/).filter((w) => w.length >= 2)
  return [...new Set(words.filter((w) => !STOP_WORDS.has(w)).map(singular))].slice(0, 5)
}

export function matchesTerms(text: string, terms: string[]): boolean {
  const normalized = normalizeText(text)
  return terms.every((term) => normalized.includes(term))
}

const VARIANTS: Record<string, string> = {
  a: '[aá]',
  e: '[eé]',
  i: '[ií]',
  o: '[oó]',
  u: '[uúü]',
  n: '[nñ]',
}

/** Expresión para Postgres que ignora acentos. Solo recibe letras y números de `searchTerms`. */
export function accentInsensitivePattern(term: string): string {
  return term.replace(/[aeioun]/g, (c) => VARIANTS[c]!)
}
