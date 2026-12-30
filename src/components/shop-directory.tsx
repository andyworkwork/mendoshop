'use client'

import { useEffect, useMemo, useState, useTransition } from 'react'
import Link from 'next/link'
import { saveShopRating } from '@/app/actions/ratings'
import { formatMoneyArs } from '@/lib/format'
import { imageFocusStyle } from '@/lib/image-focus'
import { getProductImageUrl } from '@/lib/product-images'
import { getPublicUrlFromPath } from '@/lib/publicUrl'
import { getShopBannerDisplayUrl } from '@/lib/shop-banner'
import { templateBannerSrc } from '@/lib/store-templates'
import { matchesTerms, searchTerms, type ProductSearchResult } from '@/lib/search'
import { readableTextOn } from '@/lib/themes'
import type { ShopDirectoryEntry } from '@/lib/public-directory-shops'

/** Tiendas a la vista al entrar; las demás (y sus fotos) se cargan al desplegarlas. */
const MAIN_COUNT = 3
const PAGE_SIZE = 24
const SEARCH_DELAY_MS = 300

type SearchState = { key: string; products: ProductSearchResult[]; failed: boolean }

export function ShopDirectory({ shops }: { shops: ShopDirectoryEntry[] }) {
  const [query, setQuery] = useState('')
  const [visibleCount, setVisibleCount] = useState(MAIN_COUNT)
  const [result, setResult] = useState<SearchState | null>(null)

  const terms = useMemo(() => searchTerms(query), [query])
  const key = terms.join(' ')
  const searching = key.length > 0
  const loading = searching && result?.key !== key
  const products = searching && !loading ? (result?.products ?? []) : []
  const failed = searching && !loading && Boolean(result?.failed)

  const matches = useMemo(
    () =>
      terms.length === 0
        ? shops
        : shops.filter((s) => matchesTerms([s.name, s.category_label, s.description].join(' '), terms)),
    [shops, terms],
  )

  useEffect(() => {
    if (!key) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/buscar?q=${encodeURIComponent(key)}`, { signal: controller.signal })
        if (!res.ok) throw new Error(String(res.status))
        const data = (await res.json()) as { products: ProductSearchResult[] }
        setResult({ key, products: data.products, failed: false })
      } catch {
        if (!controller.signal.aborted) setResult({ key, products: [], failed: true })
      }
    }, SEARCH_DELAY_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [key])

  if (shops.length === 0) {
    return (
      <div className="card py-12 text-center">
        <p className="font-semibold">Todavía no hay tiendas publicadas</p>
        <p className="mt-1 text-zinc-400">La primera puede ser la tuya.</p>
        <Link href="/registro" className="btn-primary mt-5">Crear mi tienda</Link>
      </div>
    )
  }

  return (
    <div>
      <form role="search" className="directory-search" onSubmit={(e) => e.preventDefault()}>
        <svg className="directory-search__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
        <input
          type="search"
          className="input directory-search__input"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setVisibleCount(searchTerms(e.target.value).length > 0 ? PAGE_SIZE : MAIN_COUNT)
          }}
          maxLength={80}
          placeholder="Buscar productos o tiendas"
          aria-label="Buscar productos o tiendas"
          autoComplete="off"
          enterKeyHint="search"
        />
      </form>

      <p role="status" className={searching ? 'mb-6 text-zinc-400' : 'sr-only'}>
        {searching && searchSummary({ loading, failed, products: products.length, shops: matches.length })}
      </p>

      {products.length > 0 && (
        <div className="mb-12">
          <h3 className="mb-4 text-xl font-semibold">Productos</h3>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {products.map((p) => <ProductResultCard key={p.id} product={p} />)}
          </ul>
        </div>
      )}

      {searching && matches.length > 0 && <h3 className="mb-4 text-xl font-semibold">Tiendas</h3>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {matches.slice(0, visibleCount).map((shop) => <ShopDirectoryCard key={shop.id} shop={shop} />)}
      </div>
      {matches.length > visibleCount && (
        <div className="mt-8 text-center">
          <button type="button" className="btn-neutral" onClick={() => setVisibleCount((n) => (n < PAGE_SIZE ? PAGE_SIZE : n + PAGE_SIZE))}>
            Ver más tiendas ({matches.length - visibleCount})
          </button>
        </div>
      )}
    </div>
  )
}

function searchSummary({ loading, failed, products, shops }: { loading: boolean; failed: boolean; products: number; shops: number }) {
  if (loading) return 'Buscando…'
  if (failed) return 'No pudimos buscar productos. Probá de nuevo en un momento.'
  if (products + shops === 0) return 'No encontramos nada con esa búsqueda. Probá con otra palabra.'
  return `${products} ${products === 1 ? 'producto' : 'productos'} y ${shops} ${shops === 1 ? 'tienda' : 'tiendas'}`
}

function ProductResultCard({ product: p }: { product: ProductSearchResult }) {
  const img = getProductImageUrl(p.image_path, 'thumb', p.updated_at)
  return (
    <li>
      <Link href={`/tienda/${p.shop_slug}?producto=${p.id}`} prefetch={false} className="product-result">
        <div className="product-result__media">
          {img && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt="" loading="lazy" style={imageFocusStyle({ x: p.image_focus_x, y: p.image_focus_y })} />
          )}
        </div>
        <div className="p-3">
          <p className="font-semibold leading-snug">{p.name}</p>
          {p.price > 0 && <p className="mt-1 tabular-nums">{formatMoneyArs(p.price)}</p>}
          <p className="mt-1 text-sm text-zinc-400">{p.shop_name}</p>
        </div>
      </Link>
    </li>
  )
}

function ShopDirectoryCard({ shop }: { shop: ShopDirectoryEntry }) {
  const logoUrl = getPublicUrlFromPath(shop.logo_path)
  const coverUrl =
    getShopBannerDisplayUrl(shop.banner_path, { cacheKey: shop.updated_at }) ??
    templateBannerSrc(shop.theme.templateId)
  const [rating, setRating] = useState(shop.viewer_rating ?? 0)
  const [message, setMessage] = useState('')
  const [pending, startTransition] = useTransition()
  const count = shop.directory_rating_count ?? 0
  const average = shop.directory_rating
  const canRate = shop.viewer_authenticated ?? false

  function rate(value: number) {
    setMessage('')
    startTransition(async () => {
      const result = await saveShopRating(shop.id, value)
      if (result.error) {
        setMessage(result.error)
        return
      }
      setRating(value)
      setMessage('Gracias por calificar.')
    })
  }

  return (
    <article className="shop-profile-card">
      <Link href={`/tienda/${shop.slug}`} tabIndex={-1} aria-hidden className="shop-profile-card__cover">
        {coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverUrl}
            alt=""
            loading="lazy"
            style={{ objectPosition: `${shop.banner_focus_x}% ${shop.banner_focus_y}%` }}
          />
        )}
      </Link>
      <div className="shop-profile-card__body">
        <header className="shop-profile-card__identity">
          <div className="shop-profile-card__avatar" style={{ backgroundColor: shop.theme.primary, color: readableTextOn(shop.theme.primary) }}>
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt={`Logo de ${shop.name}`} />
            ) : (
              <span aria-hidden>{shop.name.trim().charAt(0).toLocaleUpperCase()}</span>
            )}
          </div>
          <div className="min-w-0">
            <h3 className="shop-profile-card__name">{shop.name}</h3>
            <p className="shop-profile-card__category">{shop.category_label || 'Tienda Mendoshop'}</p>
          </div>
        </header>

        {shop.description && <p className="shop-profile-card__description">{shop.description}</p>}

        <p className="shop-profile-card__stats">
          <span><strong>{shop.view_count.toLocaleString('es-AR')}</strong> visitas</span>
          {average ? (
            <span className="shop-profile-card__rating-value"><svg className="h-4 w-4 align-[-2px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="m12 2.6 2.9 6 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9 2.9-6Z" /></svg> <strong>{average.toFixed(1)}</strong></span>
          ) : null}
        </p>

        <div className="shop-profile-card__actions">
          <Link href={`/tienda/${shop.slug}`} className="btn-primary">Ver tienda</Link>
          <a href={`https://wa.me/${shop.whatsapp_e164}`} target="_blank" rel="noopener noreferrer" className="btn-neutral">WhatsApp</a>
        </div>

        <div className="shop-profile-card__rating">
          <div className="shop-profile-card__rating-summary">
            <span>{count ? `${count} ${count === 1 ? 'calificación' : 'calificaciones'}` : 'Sin calificaciones'}</span>
            {!canRate && <span className="shop-profile-card__login block"><Link href="/login?next=%2F%23tiendas">Iniciá sesión para calificar</Link></span>}
            {message && <span role="status" className="shop-profile-card__message">{message}</span>}
          </div>
          {canRate && <div className="flex shrink-0" role="group" aria-label={`Calificar ${shop.name} de 1 a 5 estrellas`}>
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                disabled={pending}
                onClick={() => rate(value)}
                aria-label={`${value} ${value === 1 ? 'estrella' : 'estrellas'}`}
                aria-pressed={rating === value}
                title={rating ? 'Cambiar mi calificación' : 'Calificar tienda'}
                className={`shop-profile-card__star ${rating >= value ? 'is-selected' : ''}`}
              ><svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="m12 2.6 2.9 6 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9 2.9-6Z" /></svg></button>
            ))}
          </div>}
        </div>
      </div>
    </article>
  )
}
