import { HeroFeatures } from '@/components/hero-features'
import { HeroTypewriterTitle } from '@/components/hero-typewriter-title'
import { HomeHeroCta } from '@/components/home-hero-cta'
import { MendoshopPageBackground } from '@/components/mendoshop-page-background'
import { TemplateShowcaseCarousel } from '@/components/template-showcase-carousel'
import { SiteHeader } from '@/components/site-header'
import { ShopDirectory } from '@/components/shop-directory'
import { SiteFooter } from '@/components/site-footer'
import { buildHomeCarouselSlides } from '@/lib/home-carousel'
import { fetchPublicDirectoryShops } from '@/lib/public-directory-shops'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const shops = await fetchPublicDirectoryShops(24)
  const showcaseSlides = await buildHomeCarouselSlides()

  return (
    <div className="relative min-h-screen mendoshop-page-bg">
      <MendoshopPageBackground />
      <div className="relative z-10">
        <SiteHeader />
      </div>
      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-20">
        <section className="home-hero-grid py-10 sm:py-16 lg:py-20">
          <div className="home-hero-copy">
            <p className="home-hero-eyebrow">Tu negocio, listo para vender online</p>
            <div className="home-hero-title">
              <HeroTypewriterTitle />
            </div>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              Armá tu catálogo, elegí un diseño y recibí pedidos por WhatsApp. Sin complicarte con una página desde cero.
            </p>
            <HomeHeroCta />
            <div className="home-hero-proof">
              <span className="home-hero-proof__dot" aria-hidden />
              <span>7 días gratis</span>
              <span aria-hidden>·</span>
              <span>Sin tarjeta</span>
              <span aria-hidden>·</span>
              <span>Tu link propio</span>
            </div>
          </div>
          <div className="home-showcase-shell">
            <div className="home-showcase-shell__header">
              <span className="home-showcase-shell__eyebrow">Una tienda real, a tu estilo</span>
              <span className="home-showcase-shell__status"><span aria-hidden /> Vista previa</span>
            </div>
            <TemplateShowcaseCarousel slides={showcaseSlides} />
          </div>
        </section>

        <section className="home-features-section mx-auto max-w-6xl">
          <div className="home-section-heading">
            <p className="home-section-eyebrow">Todo en un mismo lugar</p>
            <h2>Lo necesario para empezar a vender</h2>
          </div>
          <HeroFeatures />
        </section>

        <section id="tiendas" className="home-directory-section mt-16 scroll-mt-24 sm:mt-20">
          <div className="home-directory-heading">
            <div>
              <p className="home-section-eyebrow">Inspirate con otros emprendimientos</p>
              <h2 className="text-2xl font-bold sm:text-3xl">Tiendas en Mendoshop</h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-zinc-400">Mirá cómo presentan sus productos otros negocios y encontrá ideas para tu propia tienda.</p>
          </div>
          <ShopDirectory shops={shops} />
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
