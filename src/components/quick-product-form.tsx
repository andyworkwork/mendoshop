'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { PricePreview } from '@/components/price-preview'
import { friendlyError } from '@/lib/friendly-error'
import { parsePriceArs, PRICE_HELP } from '@/lib/parse-price'
import { PLAN_LIMITS } from '@/lib/plans'
import { uploadProductPhoto } from '@/lib/product-upload'
import { SANITIZE_LIMITS, sanitizePlainText } from '@/lib/sanitize'
import { createClient } from '@/lib/supabase/browser'
import type { CategoryRow } from '@/types/catalog'
import type { ShopRow } from '@/types/shop'

const NEW_CATEGORY = 'new'
const SAVE_ERROR = 'No pudimos guardar el producto. Probá de nuevo en unos segundos.'

export type SavedProduct = { name: string; categoryId: string; photoFailed: boolean }

/** Foto, nombre, precio y categoría en un solo paso; crea la categoría si hace falta. */
export function QuickProductForm({
  shop,
  categories,
  productCount,
  suggestion,
  initialCategoryId,
  submitLabel = 'Guardar producto',
  secondaryAction,
  onSaved,
}: {
  shop: ShopRow
  categories: CategoryRow[]
  productCount: number
  suggestion: { category: string; icon: string; product: string }
  initialCategoryId?: string
  submitLabel?: string
  secondaryAction?: ReactNode
  onSaved: (saved: SavedProduct) => void | Promise<void>
}) {
  const [photo, setPhoto] = useState<File | null>(null)
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [categoryId, setCategoryId] = useState(initialCategoryId ?? categories[0]?.id ?? NEW_CATEGORY)
  const [newCategory, setNewCategory] = useState(categories.length === 0 ? suggestion.category : '')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  /** Si el producto falla después de crear la categoría, el reintento la reutiliza. */
  const createdCategory = useRef<{ id: string; name: string } | null>(null)
  const maxProducts = PLAN_LIMITS[shop.plan].maxProducts

  useEffect(
    () => () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl)
    },
    [photoUrl],
  )

  function choosePhoto(file: File | null) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Ese archivo no es una imagen. Elegí una foto.')
      return
    }
    setError(null)
    setPhoto(file)
    setPhotoUrl(URL.createObjectURL(file))
  }

  async function resolveCategoryId(sb: ReturnType<typeof createClient>): Promise<string> {
    if (categoryId !== NEW_CATEGORY) return categoryId
    const cleanName = sanitizePlainText(newCategory, SANITIZE_LIMITS.categoryName)
    const same = (value: string) => value.trim().toLowerCase() === cleanName.toLowerCase()
    const existing = categories.find((c) => same(c.name))
    if (existing) return existing.id
    if (createdCategory.current && same(createdCategory.current.name)) return createdCategory.current.id
    const { data, error: insertError } = await sb
      .from('categories')
      .insert({
        shop_id: shop.id,
        name: cleanName,
        sort_order: categories.length,
        icon: same(suggestion.category) ? suggestion.icon : 'tag',
      })
      .select('id')
      .single()
    if (insertError) throw insertError
    createdCategory.current = { id: data.id as string, name: cleanName }
    return createdCategory.current.id
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    const cleanName = sanitizePlainText(name, SANITIZE_LIMITS.productName)
    const cleanPrice = parsePriceArs(price)
    const problem =
      productCount >= maxProducts
        ? `Tu plan permite hasta ${maxProducts} productos.`
        : !cleanName
          ? 'Ingresá el nombre del producto.'
          : cleanPrice == null
            ? PRICE_HELP
            : categoryId === NEW_CATEGORY && !sanitizePlainText(newCategory, SANITIZE_LIMITS.categoryName)
              ? 'Ingresá un nombre para la categoría.'
              : null
    setError(problem)
    if (problem) return

    setBusy(true)
    try {
      const sb = createClient()
      const targetCategory = await resolveCategoryId(sb)
      const { data, error: insertError } = await sb
        .from('products')
        .insert({
          shop_id: shop.id,
          category_id: targetCategory,
          name: cleanName,
          price: cleanPrice,
          stock_quantity: 1,
          active: true,
          sort_order: 0,
        })
        .select('id')
        .single()
      if (insertError) throw insertError

      // El producto ya existe: si falla la foto se avisa, no se vuelve a crear.
      let photoFailed = false
      if (photo) {
        try {
          await uploadProductPhoto(sb, shop.id, data.id as string, photo)
        } catch (err) {
          console.error(err)
          photoFailed = true
        }
      }
      await onSaved({ name: cleanName, categoryId: targetCategory, photoFailed })
    } catch (err) {
      setError(friendlyError(err, SAVE_ERROR))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-[13rem_minmax(0,1fr)]">
        <div className="mx-auto w-full max-w-52">
          <label className="photo-drop">
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={busy}
              onChange={(e) => {
                choosePhoto(e.target.files?.[0] ?? null)
                e.target.value = ''
              }}
            />
            {photoUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photoUrl} alt="Foto elegida" className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 bg-black/70 py-2.5 text-sm font-semibold text-[#fff]">
                  Cambiar foto
                </span>
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-8 w-8">
                  <path d="M4 8h3l1.5-2.5h7L17 8h3v11H4V8Z" />
                  <circle cx="12" cy="13" r="3.25" />
                </svg>
                <span className="text-sm font-semibold text-zinc-100">Agregar foto</span>
                <span className="px-4 text-xs">Podés sumarla después</span>
              </>
            )}
          </label>
        </div>

        <div className="min-w-0 space-y-5">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-zinc-200">Nombre del producto</span>
            <input
              className="input"
              maxLength={SANITIZE_LIMITS.productName}
              disabled={busy}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`Ej. ${suggestion.product}`}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-zinc-200">Precio en pesos</span>
            <input
              className="input"
              inputMode="decimal"
              disabled={busy}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="8.500"
            />
            <PricePreview value={price} />
          </label>
          {categories.length > 0 && (
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-zinc-200">Categoría</span>
              <select
                className="input"
                disabled={busy}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
                <option value={NEW_CATEGORY}>+ Crear otra categoría</option>
              </select>
            </label>
          )}
          {categoryId === NEW_CATEGORY && (
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-zinc-200">
                {categories.length > 0 ? 'Nombre de la nueva categoría' : 'Categoría'}
              </span>
              <input
                className="input"
                maxLength={SANITIZE_LIMITS.categoryName}
                disabled={busy}
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Ej. Remeras"
              />
              <span className="block text-xs text-zinc-400">Agrupa productos parecidos en tu tienda.</span>
            </label>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        {secondaryAction}
        <button type="submit" disabled={busy} className="btn-primary sm:min-w-52">
          {busy ? 'Guardando…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
