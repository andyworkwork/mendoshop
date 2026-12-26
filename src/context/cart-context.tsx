'use client'

import { useMemo, useSyncExternalStore } from 'react'
import { SHARED_CART_MAX_QUANTITY } from '@/lib/shared-cart-limits'

export type CartLine = {
  productId: string
  name: string
  unitPrice: number
  quantity: number
  maxStock: number
  imagePath: string | null
  categoryId: string
  categoryName: string
  categorySortOrder: number
}

/** Mismo tope que valida el servidor al preparar el pedido. */
export const CART_QTY_MAX = SHARED_CART_MAX_QUANTITY

const STORAGE_PREFIX = 'mendoshop-cart:'
const EMPTY: CartLine[] = []

/** Un carrito por tienda. Se guarda en la pestaña para no perderlo al recargar. */
const carts = new Map<string, CartLine[]>()
const listeners = new Set<() => void>()

function isCartLine(x: unknown): x is CartLine {
  if (!x || typeof x !== 'object') return false
  const l = x as Partial<CartLine>
  return (
    typeof l.productId === 'string' &&
    typeof l.name === 'string' &&
    typeof l.unitPrice === 'number' &&
    Number.isInteger(l.quantity) &&
    l.quantity! >= 1 &&
    l.quantity! <= CART_QTY_MAX
  )
}

function readCart(shopId: string): CartLine[] {
  const cached = carts.get(shopId)
  if (cached) return cached
  let lines = EMPTY
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(STORAGE_PREFIX + shopId) ?? '[]')
    if (Array.isArray(saved)) lines = saved.filter(isCartLine)
  } catch {
    /* sin almacenamiento o dato dañado: se empieza con el carrito vacío */
  }
  carts.set(shopId, lines)
  return lines
}

function writeCart(shopId: string, lines: CartLine[]) {
  carts.set(shopId, lines)
  try {
    sessionStorage.setItem(STORAGE_PREFIX + shopId, JSON.stringify(lines))
  } catch {
    /* sin almacenamiento: el carrito sigue funcionando en memoria */
  }
  listeners.forEach((notify) => notify())
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

function cartActions(shopId: string) {
  return {
    addLine(p: Omit<CartLine, 'quantity'>) {
      const prev = readCart(shopId)
      const exists = prev.some((l) => l.productId === p.productId)
      writeCart(
        shopId,
        exists
          ? prev.map((l) =>
              l.productId === p.productId ? { ...l, quantity: Math.min(l.quantity + 1, CART_QTY_MAX) } : l,
            )
          : [...prev, { ...p, quantity: 1 }],
      )
    },
    removeLine(productId: string) {
      writeCart(shopId, readCart(shopId).filter((l) => l.productId !== productId))
    },
    setQty(productId: string, quantity: number) {
      writeCart(
        shopId,
        readCart(shopId)
          .map((l) => (l.productId === productId ? { ...l, quantity: Math.min(quantity, CART_QTY_MAX) } : l))
          .filter((l) => l.quantity > 0),
      )
    },
    clear() {
      writeCart(shopId, EMPTY)
    },
    /** Al volver a cargar la tienda: actualiza nombre y precio, y saca lo que ya no se vende. */
    syncProducts(products: { id: string; name: string; price: number; stock_quantity: number }[]) {
      const prev = readCart(shopId)
      if (prev.length === 0) return
      const available = new Map(products.filter((p) => p.stock_quantity > 0).map((p) => [p.id, p]))
      let changed = false
      const next: CartLine[] = []
      for (const l of prev) {
        const p = available.get(l.productId)
        if (!p) {
          changed = true
        } else if (p.name !== l.name || Number(p.price) !== l.unitPrice) {
          changed = true
          next.push({ ...l, name: p.name, unitPrice: Number(p.price) })
        } else {
          next.push(l)
        }
      }
      if (changed) writeCart(shopId, next)
    },
  }
}

export function useCart(shopId: string) {
  const lines = useSyncExternalStore(
    subscribe,
    () => readCart(shopId),
    () => EMPTY,
  )
  const actions = useMemo(() => cartActions(shopId), [shopId])
  const subtotal = useMemo(() => lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0), [lines])
  return { lines, subtotal, ...actions }
}
