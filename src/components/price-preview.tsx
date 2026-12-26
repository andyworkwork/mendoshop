import { formatMoneyArs } from '@/lib/format'
import { parsePriceArs, PRICE_HELP } from '@/lib/parse-price'

/** Muestra cómo se va a guardar el precio mientras se escribe. */
export function PricePreview({ value }: { value: string }) {
  const price = parsePriceArs(value)
  return (
    <span className="block text-xs text-zinc-400" aria-live="polite">
      {price == null ? (value.trim() ? PRICE_HELP : 'Ej. 8500 u 8.500') : `Se guarda como ${formatMoneyArs(price)}`}
    </span>
  )
}
