'use client'

import { useState } from 'react'
import { CART_QTY_MAX, useCart, type CartLine } from '@/context/cart-context'
import { useDialogFocus } from '@/hooks/use-dialog-focus'
import { formatMoneyArs } from '@/lib/format'
import { friendlyError } from '@/lib/friendly-error'
import { SHARED_CART_MAX_ITEMS } from '@/lib/shared-cart-limits'
import { appBaseUrl } from '@/lib/publicUrl'
import { buildWhatsAppUrl } from '@/lib/shops'
import { formatWhatsAppDetailFromStoreLines } from '@/lib/whatsapp-cart-detail'
import type { SharedCartItem } from '@/app/api/carts/route'
import type { ShopRow } from '@/types/shop'
import { getProductImageUrl } from '@/lib/product-images'

type Props = {
  shop: ShopRow
  open: boolean
  onClose: () => void
}

const ORDER_ERROR = 'No pudimos preparar el pedido. Probá de nuevo en unos segundos.'

function orderErrorForStatus(status: number): string {
  if (status === 429) return 'Hiciste varios intentos seguidos. Esperá un minuto y probá de nuevo.'
  if (status === 403) return 'Esta tienda no está recibiendo pedidos en este momento.'
  if (status === 400 || status === 413) {
    return `El pedido supera el máximo: ${SHARED_CART_MAX_ITEMS} productos distintos y ${CART_QTY_MAX} unidades de cada uno.`
  }
  return ORDER_ERROR
}

export function StoreCartDrawer({ shop, open, onClose }: Props) {
  const { lines, removeLine, setQty, subtotal, clear } = useCart(shop.id)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState<{ url: string; lines: CartLine[] } | null>(null)
  const dialogRef = useDialogFocus<HTMLElement>(open, onClose)
  // El aviso vale solo para el pedido que se envió: si el carrito cambia, desaparece.
  const sentUrl = sent?.lines === lines ? sent.url : null

  async function handleComprar() {
    if (lines.length === 0) return
    setSending(true)
    setError(null)
    try {
      const items: SharedCartItem[] = lines.map((l) => ({
        product_id: l.productId,
        name: l.name,
        unit_price: l.unitPrice,
        quantity: l.quantity,
        category_id: l.categoryId,
        category_name: l.categoryName,
        category_sort_order: l.categorySortOrder,
      }))
      const res = await fetch('/api/carts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shop_id: shop.id, items }),
      })
      if (!res.ok) {
        setError(orderErrorForStatus(res.status))
        return
      }
      const js = (await res.json()) as { id?: string; token?: string }
      if (!js.id || !js.token) throw new Error('Respuesta incompleta al guardar el carrito')

      const cartUrl = `${appBaseUrl()}/tienda/${shop.slug}/c/${js.id}?t=${encodeURIComponent(js.token)}`
      const detail = formatWhatsAppDetailFromStoreLines(lines)
      const msg = [
        `Hola! Quiero comprar en *${shop.name}*:`,
        '',
        detail,
        '',
        `*Total: ${formatMoneyArs(subtotal)}*`,
        '',
        `Ver mi carrito: ${cartUrl}`,
      ].join('\n')

      // No se vacía acá: no hay forma de saber si WhatsApp se abrió y el pedido se envió.
      const url = buildWhatsAppUrl(shop.whatsapp_e164, msg)
      setSent({ url, lines })
      window.location.assign(url)
    } catch (e) {
      setError(friendlyError(e, ORDER_ERROR))
    } finally {
      setSending(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex bg-black/60">
      <button
        type="button"
        className="min-h-0 min-w-0 flex-1 cursor-default border-0 bg-transparent"
        aria-label="Cerrar"
        onClick={onClose}
      />
      <aside
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className="flex h-full w-full max-w-md flex-col border-l border-zinc-700 bg-zinc-950 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
          <h2 id="cart-title" className="font-semibold text-white">Tu carrito</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white"
            aria-label="Cerrar carrito"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <ul className="flex-1 space-y-3 overflow-y-auto p-4">
          {lines.length === 0 && (
            <li className="py-12 text-center">
              <p className="font-medium text-white">Tu carrito está vacío</p>
              <p className="mt-1 text-sm text-zinc-400">Agregá productos y pedilos por WhatsApp.</p>
            </li>
          )}
          {lines.map((l) => {
            const img = getProductImageUrl(l.imagePath, 'thumb')
            return (
              <li key={l.productId} className="flex gap-3 rounded-xl border border-zinc-800 p-2">
                {img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img} alt="" className="h-16 w-16 rounded-lg object-cover" />
                ) : (
                  <div className="h-16 w-16 rounded-lg bg-zinc-800" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">{l.name}</p>
                  <p className="text-sm text-brand">{formatMoneyArs(l.unitPrice)}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      className="h-10 w-10 rounded-lg border border-zinc-600 text-white hover:bg-zinc-800"
                      onClick={() => setQty(l.productId, l.quantity - 1)}
                      aria-label="Quitar una unidad"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-sm text-white">{l.quantity}</span>
                    <button
                      type="button"
                      className="h-10 w-10 rounded-lg border border-zinc-600 text-white hover:bg-zinc-800 disabled:opacity-40"
                      disabled={l.quantity >= CART_QTY_MAX}
                      onClick={() => setQty(l.productId, l.quantity + 1)}
                      aria-label="Agregar una unidad"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="ml-auto min-h-10 px-2 text-sm text-red-400 hover:underline"
                      onClick={() => removeLine(l.productId)}
                    >
                      Quitar
                    </button>
                  </div>
                  {l.quantity >= CART_QTY_MAX && (
                    <p className="mt-1 text-xs text-zinc-400">Máximo {CART_QTY_MAX} unidades por producto.</p>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
        <div className="space-y-3 border-t border-zinc-800 p-4">
          <p className="flex justify-between font-semibold text-white">
            <span>Total</span>
            <span>{formatMoneyArs(subtotal)}</span>
          </p>
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          {sentUrl && (
            <div role="status" className="space-y-2 rounded-xl border border-zinc-700 p-3 text-sm text-zinc-300">
              <p>Abrimos WhatsApp con tu pedido. Guardamos el carrito por si no llegaste a enviarlo.</p>
              <div className="flex flex-wrap gap-2">
                <a href={sentUrl} className="btn-neutral btn-sm">
                  Abrir WhatsApp de nuevo
                </a>
                <button type="button" className="btn-neutral btn-sm" onClick={clear}>
                  Ya lo envié, vaciar carrito
                </button>
              </div>
            </div>
          )}
          <button
            type="button"
            disabled={lines.length === 0 || sending}
            onClick={handleComprar}
            className="btn-accent w-full py-3 disabled:opacity-50"
          >
            {sending ? 'Preparando…' : 'Comprar por WhatsApp'}
          </button>
        </div>
      </aside>
    </div>
  )
}
