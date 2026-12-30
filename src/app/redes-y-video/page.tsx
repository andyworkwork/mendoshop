import { CheckIcon } from '@/components/check-icon'
import { MendoshopPageBackground } from '@/components/mendoshop-page-background'
import { PlanVideo } from '@/components/plan-video'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { marketingServiceWhatsAppUrl } from '@/lib/platform-contact'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Redes sociales y videos para tu negocio | Mendoshop',
  description:
    'Conocé los planes Redes Listas, Videos que Venden y Negocio Completo: redes sociales, videos, página web y tienda destacada para vender más.',
  path: '/redes-y-video',
})

const PLANS = [
  {
    id: 'redes-listas',
    name: 'Redes Listas',
    mode: 'Pago único',
    video: 'plan-redes-listas-v1',
    intro: 'Dejamos tu perfil listo para vender: quien entra entiende qué ofrecés y cómo comprarte.',
    features: [
      ['Foto de perfil', 'Clara y con tu marca.'],
      ['Descripción', 'Dice qué vendés y dónde comprarte.'],
      ['Historias ordenadas', 'Para encontrar todo rápido.'],
      ['Una publicación impulsada', 'La ve más gente, con el anuncio incluido.'],
    ],
    note: null,
  },
  {
    id: 'videos-que-venden',
    name: 'Videos que Venden',
    mode: 'Pack de 3 videos',
    video: 'plan-videos-que-venden-v1',
    intro: 'Tres videos para mostrar lo que una foto no alcanza a contar. Los compartís en historias, redes y WhatsApp.',
    features: [
      ['Tu producto', 'Qué es, cómo se usa y cuánto sale.'],
      ['Por qué elegirte', 'Cómo atendés y cómo trabajás.'],
      ['Tu diferencia', 'Eso que otros no ofrecen.'],
    ],
    note: null,
  },
  {
    id: 'negocio-completo',
    name: 'Negocio Completo',
    mode: 'Plan por meses',
    video: 'plan-negocio-completo-v1',
    intro: 'Para crecer aunque no te alcance el tiempo: nos ocupamos de tus redes y vos te dedicás a vender.',
    features: [
      ['Tus redes, todos los meses', 'Las optimizamos y las manejamos por vos.'],
      ['Videos promocionales', 'Para mostrar lo que vendés.'],
      ['Página web propia', 'Con dominio incluido.'],
      ['Tienda destacada en Mendoshop', 'Con cupos limitados.'],
    ],
    note: 'Los mensajes y comentarios los seguís respondiendo vos.',
  },
] as const

export default function RedesYVideoPage() {
  return (
    <div className="relative min-h-screen mendoshop-page-bg">
      <MendoshopPageBackground />
      <div className="relative z-10">
        <SiteHeader />
      </div>

      <main className="relative z-10 pb-24">
        <section className="awning">
          <div className="mx-auto grid max-w-5xl gap-10 px-4 pb-12 pt-12 sm:pt-16 md:grid-cols-[1fr_20rem] md:items-center md:gap-14">
            <div>
              <h1 className="text-4xl font-bold leading-[1.02] sm:text-6xl">Llevá tu negocio al siguiente nivel</h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-zinc-300">
                Te ayudamos a vender más con redes sociales y videos. Mirá el resumen y elegí el plan que va con tu
                negocio.
              </p>
              <nav aria-label="Planes" className="mt-8">
                <ul className="max-w-md divide-y divide-[var(--line-strong)]/40 border-y border-[var(--line-strong)]/40">
                  {PLANS.map((plan) => (
                    <li key={plan.id}>
                      <a href={`#${plan.id}`} className="group flex min-h-14 items-center justify-between gap-4 py-3">
                        <span className="text-lg font-semibold group-hover:underline">{plan.name}</span>
                        <span className="shrink-0 text-sm text-zinc-300">{plan.mode}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
            <PlanVideo name="planes-general-v1" label="Video: resumen de los tres planes" />
          </div>
        </section>

        <div className="mx-auto max-w-5xl space-y-20 px-4 pt-24 sm:space-y-28 sm:pt-28">
          {PLANS.map((plan, i) => (
            <section
              key={plan.id}
              id={plan.id}
              aria-labelledby={`${plan.id}-titulo`}
              className={`grid scroll-mt-24 gap-8 md:items-center md:gap-16 ${
                i % 2 ? 'md:grid-cols-[1fr_20rem]' : 'md:grid-cols-[20rem_1fr]'
              }`}
            >
              <div className={i % 2 ? '' : 'md:order-last'}>
                <p className="inline-block rounded-lg bg-[var(--tint)] px-3 py-1.5 text-sm font-semibold text-brand">
                  {plan.mode}
                </p>
                <h2 id={`${plan.id}-titulo`} className="home-heading mt-4">
                  {plan.name}
                </h2>
                <p className="mt-3 max-w-prose text-lg leading-relaxed text-zinc-400">{plan.intro}</p>
                <ul className="mt-6 space-y-4">
                  {plan.features.map(([title, text]) => (
                    <li key={title} className="flex gap-3">
                      <CheckIcon />
                      <div>
                        <strong className="font-semibold text-white">{title}</strong>
                        <p className="text-zinc-400">{text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                {plan.note && <p className="mt-5 text-sm text-zinc-400">{plan.note}</p>}
                <a
                  href={marketingServiceWhatsAppUrl(plan.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp mt-7 w-full px-6 py-3 sm:w-auto"
                >
                  Consultar por {plan.name}
                </a>
              </div>
              <PlanVideo name={plan.video} label={`Video: plan ${plan.name}`} />
            </section>
          ))}

          <section className="card grid gap-6 bg-[var(--tint)] sm:p-8 md:grid-cols-[1fr_auto] md:items-center md:gap-10">
            <div>
              <h2 className="text-2xl font-semibold">¿Necesitás algo distinto?</h2>
              <p className="mt-2 max-w-prose text-zinc-300">
                Armamos un plan a tu medida: más videos, solo la página web u otra idea. Contanos qué buscás y te lo
                cotizamos.
              </p>
            </div>
            <a
              href={marketingServiceWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp px-6 py-3"
            >
              Pedir un plan a medida
            </a>
          </section>
        </div>
      </main>

      <div className="relative z-10">
        <SiteFooter />
      </div>
    </div>
  )
}
