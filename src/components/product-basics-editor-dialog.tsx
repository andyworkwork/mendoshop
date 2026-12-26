'use client'

import { useEffect, useState } from 'react'
import { PricePreview } from '@/components/price-preview'
import { useDialogFocus } from '@/hooks/use-dialog-focus'
import { parsePriceArs, PRICE_HELP, priceToInput } from '@/lib/parse-price'

type Props = {
  open: boolean
  productName: string
  initialPrice: number
  busy: boolean
  error: string | null
  onClose: () => void
  onSave: (name: string, price: number) => void
}

export function ProductBasicsEditorDialog({
  open,
  productName,
  initialPrice,
  busy,
  error,
  onClose,
  onSave,
}: Props) {
  const [name, setName] = useState(productName)
  const [price, setPrice] = useState(priceToInput(initialPrice))
  const [invalid, setInvalid] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setName(productName)
      setPrice(priceToInput(initialPrice))
      setInvalid(null)
    }
  }, [open, productName, initialPrice])

  const dialogRef = useDialogFocus<HTMLDivElement>(open, onClose)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-black/70" aria-label="Cerrar" onClick={onClose} />
      <div
        ref={dialogRef}
        className="relative z-10 w-full max-w-md rounded-2xl border border-zinc-700 bg-zinc-950 p-5 shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-basics-title"
      >
        <h2 id="product-basics-title" className="text-lg font-semibold text-white">
          Nombre y precio
        </h2>
        <div className="mt-4 space-y-3">
          <label className="block space-y-1">
            <span className="text-xs text-zinc-400">Nombre</span>
            <input
              className="input w-full"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={120}
              data-autofocus
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-zinc-400">Precio</span>
            <input
              className="input w-full"
              inputMode="decimal"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <PricePreview value={price} />
          </label>
        </div>
        {(invalid ?? error) && (
          <p role="alert" className="mt-3 text-sm text-red-400">
            {invalid ?? error}
          </p>
        )}
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button type="button" className="btn-neutral" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="button"
            disabled={busy}
            className="btn-primary text-sm"
            onClick={() => {
              const n = parsePriceArs(price)
              if (!name.trim()) return setInvalid('Ingresá el nombre del producto.')
              if (n == null) return setInvalid(PRICE_HELP)
              setInvalid(null)
              onSave(name.trim(), n)
            }}
          >
            {busy ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  )
}
