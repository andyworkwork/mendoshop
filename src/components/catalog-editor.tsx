'use client'

import { useCallback, useState } from 'react'
import { createClient } from '@/lib/supabase/browser'
import { revalidateStorefront } from '@/app/actions/shop'
import { compressImageForUpload } from '@/lib/image-compress'
import { formatMoneyArs } from '@/lib/format'
import { countProducts } from '@/lib/fetch-catalog'
import { friendlyError } from '@/lib/friendly-error'
import { parsePriceArs, PRICE_HELP } from '@/lib/parse-price'
import { PricePreview } from '@/components/price-preview'
import { PLAN_LIMITS } from '@/lib/plans'
import { getProductImageUrl, pathsToRemove, productImagePaths } from '@/lib/product-images'
import { SHOP_IMAGES_CACHE_CONTROL } from '@/lib/storage-cache'
import { CategoryIconPicker } from '@/components/category-icon-picker'
import { SettingsCollapsible } from '@/components/settings-collapsible'
import { ProductBasicsEditorDialog } from '@/components/product-basics-editor-dialog'
import { ProductDetailsEditorDialog } from '@/components/product-details-editor-dialog'
import { updateProductDetails } from '@/app/actions/catalog'
import { categoryIconLabel } from '@/lib/category-icons'
import { SANITIZE_LIMITS, sanitizePlainText } from '@/lib/sanitize'
import type { CategoryRow, ProductRow } from '@/types/catalog'
import type { ShopRow } from '@/types/shop'

const SAVE_ERROR = 'No pudimos guardar el cambio. Probá de nuevo en unos segundos.'

/** Se llama después de borrar en la base: si falla, queda un archivo suelto pero no un producto sin foto. */
async function removeProductImages(
  sb: ReturnType<typeof createClient>,
  shopId: string,
  products: { id: string; image_path: string | null }[],
) {
  const paths = products.flatMap((p) => pathsToRemove(shopId, p.id, p.image_path))
  if (paths.length === 0) return
  const { error } = await sb.storage.from('shop-images').remove(paths)
  if (error) console.error(error)
}

export function CatalogEditor({
  shop,
  initial,
}: {
  shop: ShopRow
  initial: CategoryRow[]
}) {
  const [categories, setCategories] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [catalogError, setCatalogError] = useState<string | null>(null)
  const [showAddCategoryForm, setShowAddCategoryForm] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [editingCategory, setEditingCategory] = useState<{ id: string; name: string } | null>(null)
  const [pendingDeleteCategoryId, setPendingDeleteCategoryId] = useState<string | null>(null)
  const [addProductCategoryId, setAddProductCategoryId] = useState<string | null>(null)
  const [newProductName, setNewProductName] = useState('')
  const [newProductPrice, setNewProductPrice] = useState('')
  const [detailsEditor, setDetailsEditor] = useState<{
    productId: string
    productName: string
    details: string
  } | null>(null)
  const [detailsError, setDetailsError] = useState<string | null>(null)
  const [basicsEditor, setBasicsEditor] = useState<{
    productId: string
    name: string
    price: number
  } | null>(null)
  const [basicsError, setBasicsError] = useState<string | null>(null)
  const [expandedCategoryIds, setExpandedCategoryIds] = useState<Set<string>>(() => new Set())
  const [imageRevisions, setImageRevisions] = useState<Record<string, number>>({})
  const sb = createClient()
  const limits = PLAN_LIMITS[shop.plan]
  const productCount = countProducts(categories)

  const refresh = useCallback(async () => {
    const { fetchCategoriesWithNested } = await import('@/lib/fetch-catalog')
    const tree = await fetchCategoriesWithNested(sb, shop.id, { includeInactive: true })
    setCategories(tree)
  }, [sb, shop.id])

  const publishCatalog = useCallback(async () => {
    try {
      await refresh()
      await revalidateStorefront(shop.slug)
    } catch (e) {
      console.error(e)
      setCatalogError('No pudimos actualizar la lista. Recargá la página para ver cómo quedó.')
    }
  }, [refresh, shop.slug])

  async function addCategory(nameInput?: string) {
    const name = sanitizePlainText(nameInput ?? '', SANITIZE_LIMITS.categoryName)
    if (!name) return
    setBusy(true)
    setCatalogError(null)
    const sort = categories.length
    const { error } = await sb.from('categories').insert({
      shop_id: shop.id,
      name,
      sort_order: sort,
      icon: 'tag',
    })
    setBusy(false)
    if (error) {
      setCatalogError(friendlyError(error, SAVE_ERROR))
      return
    }
    if (nameInput != null) {
      setNewCategoryName('')
      setShowAddCategoryForm(false)
    }
    await publishCatalog()
  }

  async function setCategoryIcon(categoryId: string, icon: string) {
    setBusy(true)
    setCatalogError(null)
    const { error } = await sb.from('categories').update({ icon }).eq('id', categoryId)
    setBusy(false)
    if (error) {
      setCatalogError(friendlyError(error, SAVE_ERROR))
      return
    }
    await publishCatalog()
  }

  async function deleteCategory(categoryId: string) {
    setBusy(true)
    setCatalogError(null)
    const cat = categories.find((c) => c.id === categoryId)
    const products = (cat?.products ?? []).map((p) => ({ id: p.id, image_path: p.image_path }))
    const { error } = await sb.from('categories').delete().eq('id', categoryId).eq('shop_id', shop.id)
    setBusy(false)
    if (error) {
      setCatalogError(friendlyError(error, SAVE_ERROR))
      return
    }
    await removeProductImages(sb, shop.id, products)
    if (addProductCategoryId === categoryId) {
      setAddProductCategoryId(null)
      setNewProductName('')
      setNewProductPrice('')
    }
    await publishCatalog()
  }

  async function addProduct(categoryId: string, nameInput?: string, priceInput?: string) {
    if (productCount >= limits.maxProducts) {
      setCatalogError(`Tu plan permite hasta ${limits.maxProducts} productos.`)
      return
    }
    const name = sanitizePlainText(nameInput ?? '', SANITIZE_LIMITS.productName)
    if (!name) {
      setCatalogError('Ingresá el nombre del producto.')
      return
    }

    const price = parsePriceArs(priceInput ?? '')
    if (price == null) {
      setCatalogError(PRICE_HELP)
      return
    }

    setBusy(true)
    setCatalogError(null)
    const { error } = await sb.from('products').insert({
      shop_id: shop.id,
      category_id: categoryId,
      name,
      price,
      stock_quantity: 1,
      active: true,
      sort_order: 0,
    })
    setBusy(false)
    if (error) {
      setCatalogError(friendlyError(error, SAVE_ERROR))
      return
    }
    if (nameInput != null) {
      setAddProductCategoryId(null)
      setNewProductName('')
      setNewProductPrice('')
    }
    await publishCatalog()
  }

  async function uploadProductImage(productId: string, file: File | null) {
    if (!file) return
    setBusy(true)
    setCatalogError(null)
    try {
      const { data: existing } = await sb
        .from('products')
        .select('image_path')
        .eq('id', productId)
        .maybeSingle()

      const { main, thumb } = productImagePaths(shop.id, productId)

      // La foto anterior se reemplaza recién cuando la nueva ya está lista para subir.
      const [mainFile, thumbFile] = await Promise.all([
        compressImageForUpload(file, 'main'),
        compressImageForUpload(file, 'thumb'),
      ])

      const uploadOpts = {
        upsert: true,
        contentType: 'image/webp',
        cacheControl: SHOP_IMAGES_CACHE_CONTROL,
      } as const

      const { error: upMain } = await sb.storage.from('shop-images').upload(main, mainFile, uploadOpts)
      if (upMain) throw upMain
      const { error: upThumb } = await sb.storage.from('shop-images').upload(thumb, thumbFile, uploadOpts)
      if (upThumb) throw upThumb

      const { error: dbErr } = await sb.from('products').update({ image_path: main }).eq('id', productId)
      if (dbErr) throw dbErr

      const obsolete = pathsToRemove(shop.id, productId, existing?.image_path ?? null).filter(
        (path) => path !== main && path !== thumb,
      )
      if (obsolete.length > 0) await sb.storage.from('shop-images').remove(obsolete)

      setImageRevisions((prev) => ({ ...prev, [productId]: Date.now() }))
    } catch (e) {
      setCatalogError(friendlyError(e, 'No pudimos subir la foto. Probá de nuevo o con otra imagen.'))
      setBusy(false)
      return
    }
    setBusy(false)
    await publishCatalog()
  }

  function toggleCategoryExpanded(categoryId: string) {
    setExpandedCategoryIds((prev) => {
      const next = new Set(prev)
      if (next.has(categoryId)) next.delete(categoryId)
      else next.add(categoryId)
      return next
    })
  }

  function openDetailsEditor(productId: string, productName: string, current: string | null) {
    setDetailsError(null)
    setDetailsEditor({
      productId,
      productName,
      details: current ?? '',
    })
  }

  async function saveProductDetails(text: string) {
    if (!detailsEditor) return
    setBusy(true)
    setDetailsError(null)
    try {
      const res = await updateProductDetails(shop.id, detailsEditor.productId, text.trim() || null)
      if ('error' in res) {
        setDetailsError(res.error)
        return
      }
    } catch (e) {
      setDetailsError(friendlyError(e, SAVE_ERROR))
      return
    } finally {
      setBusy(false)
    }
    setDetailsEditor(null)
    await publishCatalog()
  }

  async function toggleActive(productId: string, active: boolean) {
    setBusy(true)
    setCatalogError(null)
    const { error } = await sb.from('products').update({ active: !active }).eq('id', productId)
    setBusy(false)
    if (error) {
      setCatalogError(friendlyError(error, SAVE_ERROR))
      return
    }
    await publishCatalog()
  }

  async function toggleStockState(productId: string, stockQuantity: number) {
    setBusy(true)
    setCatalogError(null)
    const nextStock = stockQuantity > 0 ? 0 : 1
    const { error } = await sb.from('products').update({ stock_quantity: nextStock }).eq('id', productId)
    setBusy(false)
    if (error) {
      setCatalogError(friendlyError(error, SAVE_ERROR))
      return
    }
    await publishCatalog()
  }

  async function deleteProduct(productId: string) {
    setBusy(true)
    setCatalogError(null)
    const { data: row } = await sb
      .from('products')
      .select('image_path')
      .eq('id', productId)
      .maybeSingle()
    const { error } = await sb.from('products').delete().eq('id', productId)
    setBusy(false)
    if (error) {
      setCatalogError(friendlyError(error, SAVE_ERROR))
      return
    }
    await removeProductImages(sb, shop.id, [{ id: productId, image_path: row?.image_path ?? null }])
    await publishCatalog()
  }

  async function editCategoryName(categoryId: string, current: string) {
    setEditingCategory({ id: categoryId, name: current })
  }

  async function saveCategoryName() {
    if (!editingCategory) return
    const name = sanitizePlainText(editingCategory.name, SANITIZE_LIMITS.categoryName)
    if (!name) {
      setCatalogError('Ingresá un nombre válido para la categoría.')
      return
    }
    if (name === categories.find((category) => category.id === editingCategory.id)?.name) {
      setEditingCategory(null)
      return
    }
    setBusy(true)
    setCatalogError(null)
    const { error } = await sb
      .from('categories')
      .update({ name })
      .eq('id', editingCategory.id)
      .eq('shop_id', shop.id)
    setBusy(false)
    if (error) {
      setCatalogError(friendlyError(error, SAVE_ERROR))
      return
    }
    setEditingCategory(null)
    await publishCatalog()
  }

  function openBasicsEditor(productId: string, name: string, price: number) {
    setBasicsError(null)
    setBasicsEditor({ productId, name, price })
  }

  async function saveProductBasics(name: string, price: number) {
    if (!basicsEditor) return
    const safeName = sanitizePlainText(name, SANITIZE_LIMITS.productName)
    if (!safeName) {
      setBasicsError('El nombre del producto no es válido.')
      return
    }
    setBusy(true)
    setBasicsError(null)
    const { error } = await sb
      .from('products')
      .update({ name: safeName, price })
      .eq('id', basicsEditor.productId)
      .eq('shop_id', shop.id)
    setBusy(false)
    if (error) {
      setBasicsError(friendlyError(error, SAVE_ERROR))
      return
    }
    setBasicsEditor(null)
    await publishCatalog()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-zinc-400">
          Productos: {productCount} / {limits.maxProducts}
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={() => setShowAddCategoryForm((prev) => !prev)}
          className="btn-primary text-sm"
        >
          + Categoría
        </button>
      </div>

      {catalogError && (
        <p className="text-sm text-red-400" role="alert">
          {catalogError}
        </p>
      )}

      {showAddCategoryForm && (
        <form
          className="card space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            void addCategory(newCategoryName)
          }}
        >
          <label className="block text-sm text-zinc-300" htmlFor="new-category-name">
            Nombre de la categoría
          </label>
          <input
            id="new-category-name"
            type="text"
            maxLength={SANITIZE_LIMITS.categoryName}
            disabled={busy}
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="Ej. Ropa, Accesorios, Comida"
            className="input"
          />
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="btn-primary text-sm">
              {busy ? 'Guardando…' : 'Guardar categoría'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setShowAddCategoryForm(false)
                setNewCategoryName('')
              }}
              className="btn-neutral"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {categories.length === 0 && (
        <p className="text-zinc-500">Empezá creando una categoría (ej. Ropa, Accesorios, Comida).</p>
      )}

      {categories.map((cat) => {
        const expanded = expandedCategoryIds.has(cat.id)
        return (
          <section key={cat.id} className="card space-y-3">
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => toggleCategoryExpanded(cat.id)}
              className="flex w-full items-center justify-between gap-2 text-left"
            >
              <span className="min-w-0">
                <span className="block font-semibold text-brand truncate">{cat.name}</span>
                <span className="mt-0.5 block text-xs text-zinc-500">
                  {cat.products.length}{' '}
                  {cat.products.length === 1 ? 'producto' : 'productos'}
                </span>
              </span>
              <CategoryChevron open={expanded} />
            </button>

            {expanded && (
              <>
                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-zinc-800/80 pt-3">
                  <button
                    type="button"
                    disabled={busy}
                    className="btn-neutral btn-sm"
                    onClick={() => void editCategoryName(cat.id, cat.name)}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    className="btn-neutral btn-sm"
                    onClick={() => {
                      setCatalogError(null)
                      setAddProductCategoryId((prev) => (prev === cat.id ? null : cat.id))
                      setNewProductName('')
                      setNewProductPrice('')
                    }}
                  >
                    + Producto
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    className="btn-danger btn-sm"
                    onClick={() => setPendingDeleteCategoryId((prev) => (prev === cat.id ? null : cat.id))}
                  >
                    Eliminar categoría
                  </button>
                </div>
                {editingCategory?.id === cat.id && (
                  <form
                    className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3"
                    onSubmit={(event) => {
                      event.preventDefault()
                      void saveCategoryName()
                    }}
                  >
                    <label className="block text-sm text-zinc-300" htmlFor={`edit-category-${cat.id}`}>
                      Nombre de la categoría
                    </label>
                    <input
                      id={`edit-category-${cat.id}`}
                      className="input mt-2"
                      value={editingCategory.name}
                      maxLength={SANITIZE_LIMITS.categoryName}
                      onChange={(event) => setEditingCategory({ ...editingCategory, name: event.target.value })}
                      autoFocus
                    />
                    <div className="mt-3 flex gap-2">
                      <button type="submit" disabled={busy} className="btn-primary text-sm">Guardar nombre</button>
                      <button type="button" disabled={busy} onClick={() => setEditingCategory(null)} className="btn-neutral">Cancelar</button>
                    </div>
                  </form>
                )}
                {pendingDeleteCategoryId === cat.id && (
                  <div className="rounded-lg border border-red-900/60 bg-red-950/20 p-3">
                    <p className="text-sm text-red-200">
                      ¿Eliminar la categoría <span className="font-semibold">{cat.name}</span> y todos sus productos?
                      Esta acción no se puede deshacer.
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        className="btn-danger btn-sm"
                        onClick={() => {
                          setPendingDeleteCategoryId(null)
                          void deleteCategory(cat.id)
                        }}
                      >
                        Sí, eliminar categoría
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        className="btn-neutral btn-sm"
                        onClick={() => setPendingDeleteCategoryId(null)}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
                <SettingsCollapsible
                  title={`Icono ${cat.name}`}
                  subtitle={categoryIconLabel(cat.icon)}
                  defaultOpen={false}
                >
                  <CategoryIconPicker
                    value={cat.icon}
                    disabled={busy}
                    onChange={(icon) => void setCategoryIcon(cat.id, icon)}
                  />
                </SettingsCollapsible>

                {addProductCategoryId === cat.id && (
                  <form
                    className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3 space-y-3"
                    onSubmit={(e) => {
                      e.preventDefault()
                      void addProduct(cat.id, newProductName, newProductPrice)
                    }}
                  >
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block space-y-1">
                        <span className="text-xs text-zinc-400">Nombre del producto</span>
                        <input
                          type="text"
                          maxLength={SANITIZE_LIMITS.productName}
                          disabled={busy}
                          value={newProductName}
                          onChange={(e) => setNewProductName(e.target.value)}
                          placeholder="Ej. Remera básica"
                          className="input"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-xs text-zinc-400">Precio</span>
                        <input
                          type="text"
                          inputMode="decimal"
                          disabled={busy}
                          value={newProductPrice}
                          onChange={(e) => setNewProductPrice(e.target.value)}
                          placeholder="8.500"
                          className="input"
                        />
                        <PricePreview value={newProductPrice} />
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <button type="submit" disabled={busy} className="btn-primary text-sm">
                        {busy ? 'Guardando…' : 'Guardar producto'}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setAddProductCategoryId(null)
                          setNewProductName('')
                          setNewProductPrice('')
                        }}
                        className="btn-neutral"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                )}

                {cat.products.length === 0 && addProductCategoryId !== cat.id && (
                  <p className="text-xs text-zinc-500">Sin productos. Usá + Producto para cargar el primero.</p>
                )}

                <ProductList
                  products={cat.products}
                  busy={busy}
                  imageRevisions={imageRevisions}
                  onUpload={uploadProductImage}
                  onEditBasics={openBasicsEditor}
                  onEditDetails={openDetailsEditor}
                  onToggle={toggleActive}
                  onToggleStock={toggleStockState}
                  onDelete={deleteProduct}
                />
              </>
            )}
          </section>
        )
      })}

      <ProductDetailsEditorDialog
        open={Boolean(detailsEditor)}
        productName={detailsEditor?.productName ?? ''}
        initialDetails={detailsEditor?.details ?? ''}
        error={detailsError}
        busy={busy}
        onClose={() => {
          if (!busy) setDetailsEditor(null)
        }}
        onSave={(text) => void saveProductDetails(text)}
      />

      <ProductBasicsEditorDialog
        open={Boolean(basicsEditor)}
        productName={basicsEditor?.name ?? ''}
        initialPrice={basicsEditor?.price ?? 0}
        error={basicsError}
        busy={busy}
        onClose={() => {
          if (!busy) setBasicsEditor(null)
        }}
        onSave={(name, price) => void saveProductBasics(name, price)}
      />
    </div>
  )
}

function ProductList({
  products,
  busy,
  imageRevisions,
  onUpload,
  onEditBasics,
  onEditDetails,
  onToggle,
  onToggleStock,
  onDelete,
}: {
  products: ProductRow[]
  busy: boolean
  imageRevisions: Record<string, number>
  onUpload: (id: string, f: File | null) => void
  onEditBasics: (id: string, name: string, price: number) => void
  onEditDetails: (id: string, name: string, current: string | null) => void
  onToggle: (id: string, active: boolean) => void
  onToggleStock: (id: string, stockQuantity: number) => void
  onDelete: (id: string) => void
}) {
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  if (products.length === 0) return null
  return (
    <ul className="space-y-2">
      {products.map((p) => {
        const img = getProductImageUrl(
          p.image_path,
          'thumb',
          imageRevisions[p.id] ?? p.updated_at,
        )
        const inStock = p.stock_quantity > 0
        const actionBtnClass =
          'btn-neutral btn-sm'
        return (
          <li
            key={p.id}
            className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-2"
          >
            <div className="flex gap-3">
              {img ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={img}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-12 w-12 shrink-0 rounded object-contain bg-zinc-800"
                />
              ) : (
                <div className="h-12 w-12 shrink-0 rounded bg-zinc-800" />
              )}
              <div className="min-w-0 flex-1">
                <p className={`font-medium text-sm ${!p.active ? 'line-through text-zinc-500' : ''}`}>
                  {p.name}
                </p>
                <p className="text-xs text-zinc-400">
                  {formatMoneyArs(Number(p.price))} · {inStock ? 'Disponible' : 'Agotado'}
                </p>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 border-t border-zinc-800/80 pt-2">
              <button
                type="button"
                disabled={busy}
                className={`${actionBtnClass}`}
                onClick={() => onEditBasics(p.id, p.name, Number(p.price))}
              >
                Editar
              </button>
              <ProductPhotoInput
                disabled={busy}
                hasImage={Boolean(p.image_path)}
                onSelect={(file) => onUpload(p.id, file)}
              />
              <button
                type="button"
                disabled={busy}
                className={`${actionBtnClass}`}
                onClick={() => onEditDetails(p.id, p.name, p.product_details)}
              >
                Detalles{p.product_details?.trim() ? ' ✓' : ''}
              </button>
              {p.detail_view_count > 0 && (
                <span className="text-xs text-zinc-500">{p.detail_view_count} vistas</span>
              )}
              <button
                type="button"
                disabled={busy}
                className={`${actionBtnClass}`}
                onClick={() => onToggleStock(p.id, p.stock_quantity)}
              >
                {inStock ? 'Disponible' : 'Agotado'}
              </button>
              <button
                type="button"
                disabled={busy}
                className={`${actionBtnClass}`}
                onClick={() => onToggle(p.id, p.active)}
              >
                {p.active ? 'Ocultar' : 'Mostrar'}
              </button>
              <button
                type="button"
                disabled={busy}
                className="btn-danger btn-sm"
                onClick={() => setPendingDeleteId((prev) => (prev === p.id ? null : p.id))}
              >
                Eliminar
              </button>
            </div>
            {pendingDeleteId === p.id && (
              <div className="mt-2 rounded-lg border border-red-900/60 bg-red-950/20 p-2">
                <p className="text-xs text-red-200">
                  ¿Eliminar <span className="font-semibold">{p.name}</span>? Esta acción no se puede deshacer.
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    className="btn-danger btn-sm"
                    onClick={() => {
                      setPendingDeleteId(null)
                      onDelete(p.id)
                    }}
                  >
                    Sí, eliminar
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    className="btn-neutral btn-sm"
                    onClick={() => setPendingDeleteId(null)}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function ProductPhotoInput({
  disabled,
  hasImage,
  onSelect,
}: {
  disabled: boolean
  hasImage: boolean
  onSelect: (file: File) => void
}) {
  const actionBtnClass =
    'btn-neutral btn-sm'
  return (
    <label
      className={`inline-flex shrink-0 cursor-pointer items-center ${actionBtnClass}`}
    >
      <span>{hasImage ? 'Cambiar foto' : 'Foto'}</span>
      <input
        type="file"
        accept="image/*"
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) onSelect(file)
        }}
      />
    </label>
  )
}

function CategoryChevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`h-5 w-5 shrink-0 text-zinc-400 transition-transform ${open ? 'rotate-180' : ''}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  )
}
