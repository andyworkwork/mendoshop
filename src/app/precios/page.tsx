import { pageMetadata } from '@/lib/seo'
import Link from 'next/link'
import { CheckIcon } from '@/components/check-icon'
import { MendoshopPageBackground } from '@/components/mendoshop-page-background'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { CHECKOUT_PRODUCTS } from '@/lib/plan-checkout'
import { marketingServiceWhatsAppUrl } from '@/lib/platform-contact'
import { PLAN_LIMITS, planLabel } from '@/lib/plans'
import { formatMoneyArs } from '@/lib/format'
export const metadata = pageMetadata({
  title: 'Planes y precios | Mendoshop',
  description:
    'Cuánto cuesta tener tu tienda online en Mendoshop: planes Básico y Pro por mes, y 7 días de prueba gratis sin tarjeta.',
  path: '/precios',
})

export default function PreciosPage() {
  return (
    <div className="relative min-h-screen mendoshop-page-bg prices-page">
      <MendoshopPageBackground />
      <div className="relative z-10">
        <SiteHeader />
      </div>
      <main className="relative z-10 mx-auto max-w-4xl px-4 py-12 pb-24">
        <h1 className="text-4xl font-bold sm:text-6xl">Planes y precios</h1>
        <p className="mt-4 max-w-xl text-lg text-zinc-400">
          Tu tienda online con catálogo, fotos y pedidos por WhatsApp. Empezá con 7 días gratis.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {(['basic', 'pro'] as const).map((key) => {
            const meta = CHECKOUT_PRODUCTS[key]
            return (
              <article key={key} className={`card flex flex-col gap-5 sm:p-7 ${key === 'pro' ? 'border-brand bg-[var(--tint)]' : ''}`}>
                <div>
                  <h2 className="text-xl font-semibold">{meta.name}</h2>
                  <p className="text-sm text-zinc-400">{meta.summary}</p>
                </div>
                <p className="text-4xl font-semibold tracking-tight tabular-nums">
                  {formatMoneyArs(meta.priceArs)}
                  <span className="text-base font-normal text-zinc-400"> / {meta.daysAdded} días</span>
                </p>
                <ul className="space-y-2.5 text-zinc-300">
                  {meta.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <CheckIcon />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/registro" className={`mt-auto w-full ${key === 'pro' ? 'btn-primary' : 'btn-neutral'}`}>
                  Crear mi tienda
                </Link>
              </article>
            )
          })}
        </div>

        <section
          id="redes-y-video"
          className="card mt-6 grid scroll-mt-24 gap-6 sm:p-7 md:grid-cols-[1fr_auto] md:items-center md:gap-10"
        >
          <div>
            <h2 className="text-2xl font-semibold">¿Querés llevar tu negocio al siguiente nivel?</h2>
            <p className="mt-2 max-w-prose text-zinc-400">
              Te ayudamos a vender más con redes sociales y video marketing. Contanos qué vendés y armamos una
              propuesta para tu negocio.
            </p>
            <ul className="mt-4 space-y-2.5 text-zinc-300">
              {['Contenido para tus redes sociales', 'Videos animados para promocionar tu negocio'].map((f) => (
                <li key={f} className="flex gap-2">
                  <CheckIcon />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3">
            <a
              href={marketingServiceWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp px-6 py-3"
            >
              Consultar por WhatsApp
            </a>
            <Link href="/#por-que-vender" className="btn-neutral">
              Ver un video de ejemplo
            </Link>
            <Link href="/redes-y-video" className="btn-neutral">
              Saber más
            </Link>
          </div>
        </section>

        <section className="mt-8 space-y-2">
          <h2 className="text-lg font-semibold">Prueba gratis</h2>
          <p className="max-w-prose text-zinc-400">
            {planLabel('free_trial')}: {PLAN_LIMITS.free_trial.maxProducts} productos, 7 días, 2 productos
            destacados en grilla (sin carrusel), sin tarjeta. Ideal para cargar tu catálogo y probar antes de
            pagar.
          </p>
        </section>

        <section className="mt-16 space-y-4">
          <h2 className="text-2xl font-semibold">¿Para quién es?</h2>
          <p className="max-w-prose leading-relaxed text-zinc-300">
            Para <span className="font-semibold text-white">cualquier tipo de tienda o emprendimiento</span>{' '}
            que quiera mostrar productos o servicios online y cerrar pedidos por WhatsApp: indumentaria,
            gastronomía, belleza, ferretería, regalería, tecnología y lo que vendas. Armás tu catálogo con
            categorías, fotos y plantillas a tu medida; no hace falta encajar en un rubro fijo.
          </p>
          <p className="text-sm text-zinc-400">Algunos ejemplos de cómo lo usan distintos negocios:</p>
          <ul className="divide-y divide-zinc-800 border-y border-zinc-800">
            <li className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr]">
              <strong className="text-white">Ropa y accesorios</strong>
              <p className="text-zinc-400">
                Detalle por producto (talle, material) y fotos en la vitrina, entre otros rubros similares.
              </p>
            </li>
            <li className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr]">
              <strong className="text-white">Comida y repostería</strong>
              <p className="text-zinc-400">
                Pedidos por WhatsApp con carrito claro; también sirve para bebidas, boxes y delivery local.
              </p>
            </li>
            <li className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr]">
              <strong className="text-white">Servicios y manicura</strong>
              <p className="text-zinc-400">
                Link en bio, QR en el local y redes en el pie; igual de útil para talleres, clases o turnos.
              </p>
            </li>
          </ul>
        </section>

        <section className="mt-16 space-y-6">
          <h2 className="text-2xl font-semibold">Preguntas frecuentes</h2>
          <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
            <div>
              <dt className="font-medium text-white">¿Necesito Mercado Pago?</dt>
              <dd className="text-zinc-400 mt-1">
                No para vender: tus clientes te escriben por WhatsApp. MP sirve para renovar el plan de la
                tienda desde el panel.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-white">¿Puedo cambiar de plan?</dt>
              <dd className="text-zinc-400 mt-1">
                Sí. En Dashboard → Cuenta podés pagar Básico o Pro y se suman días a tu vigencia.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-white">¿Qué pasa si vence el plan?</dt>
              <dd className="text-zinc-400 mt-1">
                La tienda puede dejar de mostrarse al público hasta que renueves. Te avisamos antes en el
                panel.
              </dd>
            </div>
            <div>
              <dt className="font-medium text-white">¿Dónde pongo el link?</dt>
              <dd className="text-zinc-400 mt-1">
                En Instagram, TikTok, estados de WhatsApp y QR en tu local. En el panel tenés la sección
                Mis redes con todo listo para copiar.
              </dd>
            </div>
          </dl>
        </section>

        <p className="mt-16">
          <Link href="/registro" className="btn-primary px-8 py-3">
            Empezar gratis
          </Link>
        </p>
      </main>
      <SiteFooter />
    </div>
  )
}
