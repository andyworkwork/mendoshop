import Link from 'next/link'
import { CheckIcon } from '@/components/check-icon'
import { DashboardProStats } from '@/components/dashboard-pro-stats'
import { PlanExpiryBanner } from '@/components/plan-expiry-banner'
import { ShopPlanGrantNotices } from '@/components/shop-plan-grant-notices'
import { requireDashboardShop } from '@/lib/dashboard'
import { fetchUnseenPlanGrants, markPlanGrantsSeen } from '@/lib/plan-grants'
import { isTemplateOnboardingDoneFromCookie } from '@/lib/first-steps'
import { isDesignChosen, ONBOARDING_PATH } from '@/lib/onboarding'
import { planHasViewCount, planLabel } from '@/lib/plans'
import { createClient } from '@/lib/supabase/server'
import { fetchCategoriesWithNested, countProducts } from '@/lib/fetch-catalog'
import { cookies } from 'next/headers'
import { shopPublicUrl } from '@/lib/publicUrl'

export default async function DashboardHomePage() {
  const shop = await requireDashboardShop()
  const supabase = await createClient()
  const cookieStore = await cookies()
  const designChosen = isDesignChosen(
    shop.theme.templateId,
    isTemplateOnboardingDoneFromCookie(cookieStore, shop.id),
  )
  const categories = await fetchCategoriesWithNested(supabase, shop.id, { includeInactive: true })
  const products = countProducts(categories)
  const whatsappReady = shop.whatsapp_e164.replace(/\D/g, '').length >= 10
  const setupSteps = [
    {
      title: 'Creá tu tienda',
      detail: 'Tu link ya funciona.',
      href: '/dashboard/settings',
      done: true,
      action: 'Ver datos',
    },
    {
      title: 'Elegí el diseño',
      detail: 'Colores y portada listos para tu rubro.',
      href: `${ONBOARDING_PATH}?paso=diseno`,
      done: designChosen,
      action: 'Elegir diseño',
    },
    {
      title: 'Cargá tu primer producto',
      detail: 'Con una foto, un nombre y el precio alcanza.',
      href: `${ONBOARDING_PATH}?paso=producto`,
      done: products > 0,
      action: 'Cargar producto',
    },
    ...(whatsappReady
      ? []
      : [
          {
            title: 'Completá tu WhatsApp',
            detail: 'Ahí te llegan los pedidos.',
            href: '/dashboard/settings',
            done: false,
            action: 'Agregar WhatsApp',
          },
        ]),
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

      {nextStep ? (
        <section className="card space-y-5 sm:p-7" aria-labelledby="setup-guide-title">
          <div>
            <h2 id="setup-guide-title" className="text-xl font-semibold">Terminá de preparar tu tienda</h2>
            <p className="mt-1 text-sm text-zinc-400">{setupDone} de {setupSteps.length} pasos listos</p>
          </div>
          <ol className="divide-y divide-zinc-800 border-y border-zinc-800">
            {setupSteps.map((step, index) => (
              <li key={step.title} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${step.done ? 'bg-brand text-[#1a1a1a]' : 'bg-zinc-800 text-zinc-300'}`} aria-hidden="true">
                  {step.done ? <CheckIcon className="h-4 w-4" /> : index + 1}
                </span>
                <div className="min-w-0 flex-1 basis-48">
                  <h3 className="font-semibold">{step.title}{step.done && <span className="sr-only"> (listo)</span>}</h3>
                  <p className="text-sm text-zinc-400">{step.detail}</p>
                </div>
                {!step.done && (
                  <Link href={step.href} className={`${step === nextStep ? 'btn-primary' : 'btn-neutral'} w-full sm:w-auto`}>
                    {step.action}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <section className="card flex flex-wrap items-center justify-between gap-4" aria-labelledby="share-title">
          <div>
            <h2 id="share-title" className="text-lg font-semibold">Tu tienda está lista para compartir</h2>
            <p className="mt-1 text-sm text-zinc-400">Mandá el link a tus clientes o seguí sumando productos.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard/catalog" className="btn-neutral">Agregar productos</Link>
            <Link href="/dashboard/mis-redes" className="btn-primary">Compartir mi tienda</Link>
          </div>
        </section>
      )}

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
