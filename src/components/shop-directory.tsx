'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { saveShopRating } from '@/app/actions/ratings'
import { getPublicUrlFromPath } from '@/lib/publicUrl'
import { getShopBannerDisplayUrl } from '@/lib/shop-banner'
import { templateBannerSrc } from '@/lib/store-templates'
import { readableTextOn } from '@/lib/themes'
import type { ShopDirectoryEntry } from '@/lib/public-directory-shops'

export function ShopDirectory({ shops }: { shops: ShopDirectoryEntry[] }) {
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
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {shops.map((shop) => <ShopDirectoryCard key={shop.id} shop={shop} />)}
    </div>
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
