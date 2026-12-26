'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { saveShopRating } from '@/app/actions/ratings'
import { getPublicUrlFromPath } from '@/lib/publicUrl'
import type { ShopDirectoryEntry } from '@/lib/public-directory-shops'

export function ShopDirectory({ shops }: { shops: ShopDirectoryEntry[] }) {
  if (shops.length === 0) {
    return (
      <p className="text-center text-zinc-500">
        Todavía no hay tiendas publicadas. ¡Sé la primera en{' '}
        <Link href="/registro" className="text-brand-accent underline">crear la tuya</Link>!
      </p>
    )
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {shops.map((shop) => <ShopDirectoryCard key={shop.id} shop={shop} />)}
    </div>
  )
}

function ShopDirectoryCard({ shop }: { shop: ShopDirectoryEntry }) {
  const logoUrl = getPublicUrlFromPath(shop.logo_path)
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
      setMessage('¡Gracias por calificar!')
    })
  }

  return (
    <article className="shop-profile-card">
      <div className="shop-profile-card__content">
        <header className="shop-profile-card__identity">
          <div className="shop-profile-card__avatar" style={{ backgroundColor: shop.theme.primary }}>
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
          <Link href={`/tienda/${shop.slug}`} className="shop-profile-card__arrow" aria-label={`Abrir tienda ${shop.name}`} title="Abrir tienda">↗</Link>
        </header>

        <p className="shop-profile-card__description">
          {shop.description || 'Conocé sus productos y descubrí todo lo que esta tienda tiene para vos.'}
        </p>

        <div className="shop-profile-card__stats" aria-label="Datos de la tienda">
          <div>
            <span>Visitas</span>
            <strong>{shop.view_count.toLocaleString('es-AR')}</strong>
          </div>
          <div>
            <span>Rubro</span>
            <strong className="shop-profile-card__stat-category">{shop.category_label || 'General'}</strong>
          </div>
          <div>
            <span>Valoración</span>
            <strong className="shop-profile-card__rating-value"><span aria-hidden>★</span> {average ? average.toFixed(1) : '—'}</strong>
          </div>
        </div>

        <div className="shop-profile-card__actions">
          <Link href={`/tienda/${shop.slug}`} className="shop-profile-card__primary-action">Ver tienda</Link>
          <a href={`https://wa.me/${shop.whatsapp_e164}`} target="_blank" rel="noopener noreferrer" className="shop-profile-card__secondary-action">WhatsApp</a>
        </div>

        <div className="shop-profile-card__rating">
          <div className="shop-profile-card__rating-summary">
            <span>{count ? `${count} ${count === 1 ? 'calificación' : 'calificaciones'}` : 'Sé la primera persona en calificar'}</span>
            {message && <span role="status" className="shop-profile-card__message">{message}</span>}
          </div>
          <div className="flex shrink-0" role="group" aria-label={`Calificar ${shop.name} de 1 a 5 estrellas`}>
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                disabled={pending || !canRate}
                onClick={() => rate(value)}
                aria-label={`${value} ${value === 1 ? 'estrella' : 'estrellas'}`}
                aria-pressed={rating === value}
                title={rating ? 'Cambiar mi calificación' : 'Calificar tienda'}
                className={`shop-profile-card__star ${rating >= value ? 'is-selected' : ''}`}
              >★</button>
            ))}
          </div>
        </div>
        {!canRate && <p className="shop-profile-card__login"><Link href="/login?next=%2F%23tiendas">Iniciá sesión para calificar</Link></p>}
      </div>
    </article>
  )
}
