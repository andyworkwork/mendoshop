import Link from 'next/link'
import { CheckIcon } from '@/components/check-icon'
import { DashboardProStats } from '@/components/dashboard-pro-stats'
import { PlanExpiryBanner } from '@/components/plan-expiry-banner'
import { ShopPlanGrantNotices } from '@/components/shop-plan-grant-notices'
import { requireDashboardShop } from '@/lib/dashboard'
import { fetchUnseenPlanGrants, markPlanGrantsSeen } from '@/lib/plan-grants'
import { isTemplateOnboardingDoneFromCookie } from '@/lib/first-steps'
import { planHasViewCount, planLabel } from '@/lib/plans'
import { createClient } from '@/lib/supabase/server'
import { fetchCategoriesWithNested, countProducts } from '@/lib/fetch-catalog'
import { cookies } from 'next/headers'
import { shopPublicUrl } from '@/lib/publicUrl'

export default async function DashboardHomePage() {
  const shop = await requireDashboardShop()
  const supabase = await createClient()
  const cookieStore = await cookies()
  const templateOnboardingDone = isTemplateOnboardingDoneFromCookie(cookieStore, shop.id)
  const categories = await fetchCategoriesWithNested(supabase, shop.id, { includeInactive: true })
  const products = countProducts(categories)
  const whatsappReady = shop.whatsapp_e164.replace(/\D/g, '').length >= 10
  const setupSteps = [
    {
      title: 'Elegí el diseño de tu tienda',
      detail: 'Plantilla, portada y colores. Podés cambiarlo más adelante.',
      href: '/dashboard/editar-tienda?open=appearance&first=1',
      done: templateOnboardingDone,
      action: 'Elegir diseño',
    },
    {
      title: 'Agregá tus productos',
      detail: 'Creá una categoría y cargá al menos un producto.',
      href: '/dashboard/catalog',
      done: products > 0,
      action: products > 0 ? 'Ver productos' : 'Cargar productos',
    },
    {
      title: 'Revisá dónde llegan los pedidos',
      detail: 'Confirmá que el WhatsApp de contacto sea correcto.',
      href: '/dashboard/settings',
      done: whatsappReady,
      action: whatsappReady ? 'Revisar contacto' : 'Configurar WhatsApp',
    },
  ]
  const setupDone = setupSteps.filter((step) => step.done).length
  const nextStep = setupSteps.find((step) => !step.done)
  const planGrants = await fetchUnseenPlanGrants(supabase, shop.id)
  if (planGrants.length > 0) {
    await markPlanGrantsSeen(
      supabase,
      planGrants.map((g) => g.id),
    )
  }

  return (
    <div className="dashboard-home space-y-6">
      <PlanExpiryBanner shop={shop} />
      <ShopPlanGrantNotices grants={planGrants} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-zinc-400">Tu espacio de trabajo</p>
          <h1 className="text-3xl font-semibold">Hola, {shop.name}</h1>
        </div>
        <a href={shopPublicUrl(shop.slug)} target="_blank" rel="noreferrer" className="btn-neutral">
          Ver mi tienda
        </a>
      </div>

      <section className="card space-y-5" aria-labelledby="setup-guide-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-zinc-400">Guía rápida</p>
            <h2 id="setup-guide-title" className="mt-1 text-xl font-bold">Prepará tu tienda a tu ritmo</h2>
            <p className="mt-1 text-sm text-zinc-400">Podés volver a estos pasos cuando quieras.</p>
          </div>
          <p className="text-sm font-medium text-zinc-300">{setupDone} de {setupSteps.length} pasos listos</p>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-zinc-800" role="progressbar" aria-valuenow={setupDone} aria-valuemin={0} aria-valuemax={setupSteps.length} aria-label="Progreso de configuración">
          <div className="h-full rounded-full bg-brand" style={{ width: `${(setupDone / setupSteps.length) * 100}%` }} />
        </div>
        <ol className="grid gap-3 md:grid-cols-3">
          {setupSteps.map((step, index) => (
            <li key={step.title} className={`rounded-xl border p-4 ${step.done ? 'border-brand/30 bg-brand/5' : 'border-zinc-700 bg-zinc-900/40'}`}>
              <div className="flex items-start gap-3">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${step.done ? 'bg-brand text-[#1a1a1a]' : 'bg-zinc-800 text-zinc-300'}`} aria-hidden="true">
                  {step.done ? <CheckIcon className="h-4 w-4" /> : index + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="font-semibold">{step.title}</h3>
                  <p className="mt-1 text-sm text-zinc-400">{step.detail}</p>
                  <Link href={step.href} className="mt-1 inline-flex min-h-10 items-center text-sm font-semibold text-brand hover:underline">
                    {step.action} →
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-4">
          <p className="text-sm text-zinc-400">{nextStep ? `Siguiente sugerencia: ${nextStep.title.toLowerCase()}.` : '¡Ya está lista para compartir!'}</p>
          <Link href="/dashboard/mis-redes" className="btn-primary text-sm">Compartir mi tienda →</Link>
        </div>
      </section>

      <section aria-label="Resumen de la tienda">
        <h2 className="mb-3 text-lg font-semibold">Resumen</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <article className="card">
            <p className="text-sm text-zinc-500">Plan</p>
            <p className="text-2xl font-semibold">{planLabel(shop.plan)}</p>
          </article>
          <article className="card">
            <p className="text-sm text-zinc-500">Productos</p>
            <p className="text-2xl font-semibold tabular-nums">{products}</p>
          </article>
          <article className="card">
            <p className="text-sm text-zinc-500">Visitas (total)</p>
            {planHasViewCount(shop.plan) ? (
            <p className="text-2xl font-semibold tabular-nums">{shop.view_count}</p>
            ) : (
              <p className="text-sm text-zinc-400">
                Plan Pro{' '}
                <Link href="/precios" className="text-brand-accent underline">
                  Ver planes
                </Link>
              </p>
            )}
          </article>
        </div>
      </section>

      <DashboardProStats shop={shop} />
    </div>
  )
}
