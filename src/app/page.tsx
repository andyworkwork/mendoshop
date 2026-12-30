import { JsonLd } from '@/components/json-ld'
import { pageMetadata, siteJsonLd } from '@/lib/seo'
import Link from 'next/link'
import { HomeHeroCta } from '@/components/home-hero-cta'
import { HomeOrderSection } from '@/components/home-order-section'
import { HomeRubrosSection } from '@/components/home-rubros-section'
import { HomeVideoSection } from '@/components/home-video-section'
import { MendoshopLogo, MendoshopWordmark } from '@/components/mendoshop-logo'
import { MendoshopPageBackground } from '@/components/mendoshop-page-background'
import { TemplateShowcaseCarousel } from '@/components/template-showcase-carousel'
import { SiteHeader } from '@/components/site-header'
import { ShopDirectory } from '@/components/shop-directory'
import { SiteFooter } from '@/components/site-footer'
import { buildHomeCarouselSlides } from '@/lib/home-carousel'
import { fetchPublicDirectoryShops } from '@/lib/public-directory-shops'
import { getSessionNavState } from '@/lib/session-nav'

export const metadata = pageMetadata({
  title: 'Mendoshop | Tiendas online de Mendoza',
  description:
    'Creá tu tienda online en minutos: catálogo con fotos, diseño a tu gusto y pedidos por WhatsApp. Probala 7 días gratis, sin tarjeta.',
  path: '/',
})

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [shops, showcaseSlides, session] = await Promise.all([
    fetchPublicDirectoryShops(),
    buildHomeCarouselSlides(),
    getSessionNavState(),
  ])

  return (
    <div className="relative min-h-screen mendoshop-page-bg">
      <JsonLd data={siteJsonLd()} />
      <MendoshopPageBackground />
      <div className="relative z-10">
        <SiteHeader />
      </div>
      <main className="relative z-10">
        <section className="awning">
          <div className="home-hero-grid mx-auto max-w-6xl px-4 pb-8 pt-12 sm:pt-16 lg:pb-10 lg:pt-20">
            <div className="home-hero-copy">
              <div className="home-brand">
                <MendoshopLogo size={64} className="h-14 w-14 sm:h-16 sm:w-16" />
                <div>
                  <p className="home-brand__name">
                    <MendoshopWordmark />
                  </p>
                  <p className="home-brand__tagline">Tiendas online de Mendoza</p>
                </div>
              </div>
              <div className="home-hero-title">
                <h1>Tu tienda online en minutos</h1>
              </div>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-zinc-400">
                Con Mendoshop armás tu catálogo, elegís un diseño y recibís los pedidos por WhatsApp.
              </p>
              <HomeHeroCta loggedIn={session.loggedIn} hasShop={session.hasShop} />
              {!session.hasShop && (
                <p className="mt-4 text-sm font-medium text-zinc-400">7 días gratis, sin tarjeta.</p>
              )}
            </div>
            <div className="home-showcase-shell">
              <TemplateShowcaseCarousel slides={showcaseSlides} />
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-6xl space-y-24 px-4 pb-24 pt-24 sm:space-y-32 sm:pt-28">
          <HomeOrderSection />
          <HomeRubrosSection />

          <section id="tiendas" className="scroll-mt-24">
            <div className="home-directory-heading">
              <h2 className="home-heading">Tiendas en Mendoshop</h2>
              <p className="max-w-md leading-relaxed text-zinc-400">
                Buscá un producto o una tienda, o entrá a mirar qué venden.
              </p>
            </div>
            <ShopDirectory shops={shops} />
          </section>

          <HomeVideoSection />
        </div>

        {!session.hasShop && (
          <section className="awning mb-14">
            <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-14 sm:py-16">
              <h2 className="home-heading max-w-xl">Empezá hoy con tu primer producto</h2>
              <p className="max-w-lg text-lg text-zinc-400">
                Con un nombre, un WhatsApp y una foto ya podés compartir tu tienda.
              </p>
              <Link href="/registro" className="btn-primary mt-6 self-start px-6 py-3">
                Crear mi tienda gratis
              </Link>
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
