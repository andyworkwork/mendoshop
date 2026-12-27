import Image from 'next/image'
import { STORE_TEMPLATES } from '@/lib/store-templates'
import { STORE_TEMPLATES as PHOTO_TEMPLATES } from '@/lib/store-templates.generated'

/** Las dos primeras posiciones grandes del mosaico quedan para fotos con mucho color. */
const ORDER = ['ropa', 'plantas', 'manicura', 'deportivos', 'bijuteria']

export function HomeRubrosSection() {
  const rank = (id: string) => {
    const i = ORDER.findIndex((prefix) => id.startsWith(prefix))
    return i < 0 ? ORDER.length : i
  }
  const photos = [...PHOTO_TEMPLATES].sort((a, b) => rank(a.id) - rank(b.id)).slice(0, 8)
  const others = STORE_TEMPLATES.slice(PHOTO_TEMPLATES.length).map((t) => t.name.toLowerCase())

  return (
    <section>
      <div className="mb-8 max-w-2xl">
        <h2 className="home-heading">Un diseño para lo que vendés</h2>
        <p className="mt-3 text-lg leading-relaxed text-zinc-400">
          También hay para {others.slice(0, -1).join(', ')} y {others.at(-1)}. Si lo tuyo es otra cosa, hay uno
          neutro que va con todo.
        </p>
      </div>
      <div className="rubro-mosaic">
        {photos.map((t, i) => (
          <figure key={t.id} className="rubro-mosaic__item">
            <Image
              src={t.bannerSrc}
              alt=""
              fill
              className="object-cover"
              sizes={i === 0 || i === 5 ? '(max-width: 960px) 100vw, 576px' : '(max-width: 960px) 50vw, 288px'}
            />
            <figcaption>{t.name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
