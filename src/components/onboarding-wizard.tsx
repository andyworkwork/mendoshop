'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { revalidateStorefront, updateShopSettings } from '@/app/actions/shop'
import { QuickProductForm, type SavedProduct } from '@/components/quick-product-form'
import { StepProgress } from '@/components/step-progress'
import { TemplateCard } from '@/components/template-card'
import { TemplateShowcasePreview } from '@/components/template-showcase-preview'
import { countProducts, fetchCategoriesWithNested } from '@/lib/fetch-catalog'
import { markFirstStepsDone } from '@/lib/first-steps'
import { friendlyError } from '@/lib/friendly-error'
import {
  ONBOARDING_PATH,
  starterForTemplate,
  templateIdForRubro,
  type OnboardingStep,
} from '@/lib/onboarding'
import { shopPublicUrl } from '@/lib/publicUrl'
import { createClient } from '@/lib/supabase/browser'
import { resolveTemplateShowcase } from '@/lib/template-showcase-data'
import { THEME_TEMPLATES } from '@/lib/themes'
import type { CategoryRow } from '@/types/catalog'
import type { ShopRow } from '@/types/shop'

const STEPS: OnboardingStep[] = ['diseno', 'producto', 'listo']
const STEP_NAMES = ['Diseño', 'Primer producto', 'Compartir'] as const
const DESIGN_ERROR = 'No pudimos guardar el diseño. Probá de nuevo.'

export function OnboardingWizard({
  shop,
  initialCategories,
  initialStep,
  designChosen,
}: {
  shop: ShopRow
  initialCategories: CategoryRow[]
  initialStep: OnboardingStep
  designChosen: boolean
}) {
  const router = useRouter()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const recommendedId = templateIdForRubro(shop.category_label) ?? 'minimal'
  const [step, setStep] = useState(initialStep)
  const [savedTemplateId, setSavedTemplateId] = useState(designChosen ? shop.theme.templateId : null)
  const [templateId, setTemplateId] = useState(designChosen ? shop.theme.templateId : recommendedId)
  const [categories, setCategories] = useState(initialCategories)
  const [lastProduct, setLastProduct] = useState<SavedProduct | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const productCount = countProducts(categories)

  /** La sugerida va primero para no tener que buscarla. */
  const templates = useMemo(
    () => [...THEME_TEMPLATES].sort((a, b) => Number(b.id === recommendedId) - Number(a.id === recommendedId)),
    [recommendedId],
  )
  const selected = THEME_TEMPLATES.find((t) => t.id === templateId)

  useEffect(() => {
    if (!moved.current) return
    window.scrollTo({ top: 0 })
    headingRef.current?.focus({ preventScroll: true })
  }, [step])

  function goTo(next: OnboardingStep) {
    moved.current = true
    setError(null)
    setStep(next)
    window.history.replaceState(null, '', `${ONBOARDING_PATH}?paso=${next}`)
  }

  async function saveDesign() {
    // Sin cambios no se guarda: pisaría colores que el comercio ya personalizó.
    if (!selected || templateId === savedTemplateId) {
      goTo('producto')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const res = await updateShopSettings(shop.id, { theme: selected.defaults })
      if ('error' in res && res.error) {
        setError(DESIGN_ERROR)
        return
      }
      setSavedTemplateId(templateId)
      markFirstStepsDone(shop.id)
      goTo('producto')
    } catch (err) {
      setError(friendlyError(err, DESIGN_ERROR))
    } finally {
      setBusy(false)
    }
  }

  async function onProductSaved(saved: SavedProduct) {
    setLastProduct(saved)
    try {
      setCategories(await fetchCategoriesWithNested(createClient(), shop.id, { includeInactive: true }))
      await revalidateStorefront(shop.slug)
    } catch (err) {
      // El producto ya se guardó; solo falló refrescar la vista.
      console.error(err)
    }
    router.refresh()
    goTo('listo')
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <StepProgress steps={STEP_NAMES} current={STEPS.indexOf(step)} label="Puesta en marcha de tu tienda" />

      {step === 'diseno' && (
        <section className="space-y-6">
          <header>
            <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold outline-none sm:text-3xl">
              Elegí cómo se ve tu tienda
            </h1>
            <p className="mt-2 text-zinc-400">
              Después podés cambiar los colores y la foto de portada cuando quieras.
            </p>
          </header>
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
              {templates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  selected={template.id === templateId}
                  badge={
                    template.id === recommendedId && recommendedId !== 'minimal'
                      ? 'Para tu rubro'
                      : undefined
                  }
                  disabled={busy}
                  onSelect={() => setTemplateId(template.id)}
                />
              ))}
            </div>
            {selected && (
              <div className="hidden lg:sticky lg:top-8 lg:block">
                <p className="mb-3 text-center text-sm text-zinc-400">Así se vería</p>
                <TemplateShowcasePreview
                  template={{ ...selected, bannerSrc: selected.bannerSrc ?? '', carouselSrc: '' }}
                  showcase={{
                    ...resolveTemplateShowcase(
                      { ...selected, bannerSrc: selected.bannerSrc ?? '', carouselSrc: '' },
                      null,
                    ),
                    shopName: shop.name,
                  }}
                  caption={selected.name}
                />
              </div>
            )}
          </div>
          <div className="onboarding-actions">
            {error && (
              <p role="alert" className="w-full text-sm text-red-400">
                {error}
              </p>
            )}
            <button type="button" className="btn-neutral" disabled={busy} onClick={() => goTo('producto')}>
              Ahora no
            </button>
            <button
              type="button"
              className="btn-primary flex-1 sm:min-w-52 sm:flex-none"
              disabled={busy}
              onClick={() => void saveDesign()}
            >
              {busy ? 'Guardando…' : 'Usar este diseño'}
            </button>
          </div>
        </section>
      )}

      {step === 'producto' && (
        <section className="mx-auto max-w-3xl space-y-6">
          <header>
            <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold outline-none sm:text-3xl">
              {productCount > 0 ? 'Agregá otro producto' : 'Cargá tu primer producto'}
            </h1>
            <p className="mt-2 text-zinc-400">
              Con el nombre y el precio ya aparece en tu tienda. Todo se puede editar después.
            </p>
          </header>
          <div className="card sm:p-7">
            <QuickProductForm
              shop={shop}
              categories={categories}
              productCount={productCount}
              suggestion={starterForTemplate(templateIdForRubro(shop.category_label) ?? templateId)}
              submitLabel="Publicar producto"
              onSaved={onProductSaved}
            />
          </div>
          <div className="flex flex-wrap justify-between gap-3">
            <button type="button" className="btn-neutral" onClick={() => goTo('diseno')}>
              Volver al diseño
            </button>
            <button type="button" className="btn-neutral" onClick={() => goTo('listo')}>
              Ahora no
            </button>
          </div>
        </section>
      )}

      {step === 'listo' && (
        <FinishStep
          shop={shop}
          headingRef={headingRef}
          productCount={productCount}
          lastProduct={lastProduct}
          onAddProduct={() => goTo('producto')}
        />
      )}
    </div>
  )
}

function FinishStep({
  shop,
  headingRef,
  productCount,
  lastProduct,
  onAddProduct,
}: {
  shop: ShopRow
  headingRef: React.RefObject<HTMLHeadingElement | null>
  productCount: number
  lastProduct: SavedProduct | null
  onAddProduct: () => void
}) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const url = shopPublicUrl(shop.slug)
  const hasProducts = productCount > 0 || lastProduct !== null

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('failed')
    }
  }

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold outline-none sm:text-3xl">
          {hasProducts ? 'Tu tienda ya se puede compartir' : 'Falta cargar un producto'}
        </h1>
        <p className="mt-2 text-zinc-400">
          {lastProduct
            ? `“${lastProduct.name}” ya está publicado. Mandales el link a tus clientes.`
            : hasProducts
              ? 'Mandales el link a tus clientes.'
              : 'Tu tienda está online, pero vacía. Sumá al menos un producto antes de compartirla.'}
        </p>
      </header>

      {lastProduct?.photoFailed && (
        <p role="alert" className="rounded-xl border border-amber-800 bg-amber-950/40 p-4 text-sm text-amber-200">
          El producto se guardó, pero la foto no se pudo subir. Podés agregarla desde{' '}
          <Link href="/dashboard/catalog" className="font-semibold underline">
            Productos
          </Link>
          .
        </p>
      )}

      {hasProducts ? (
        <>
          <div className="card space-y-4">
            <p className="break-all font-semibold text-zinc-100">{url}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                className="btn-whatsapp"
                href={`https://wa.me/?text=${encodeURIComponent(`Mirá mi tienda ${shop.name}: ${url}`)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Compartir por WhatsApp
              </a>
              <button type="button" className="btn-neutral" onClick={() => void copyLink()}>
                {copyStatus === 'copied' ? 'Link copiado' : 'Copiar link'}
              </button>
              <a className="btn-neutral" href={url} target="_blank" rel="noopener noreferrer">
                Ver mi tienda
              </a>
            </div>
            <p role="status" className="sr-only">
              {copyStatus === 'copied' ? 'Link copiado' : ''}
            </p>
            {copyStatus === 'failed' && (
              <p role="alert" className="text-sm text-red-400">
                No se pudo copiar. Mantené apretado el link para copiarlo.
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn-neutral" onClick={onAddProduct}>
              Agregar otro producto
            </button>
            <Link href="/dashboard" className="btn-neutral">
              Ir al panel
            </Link>
          </div>
        </>
      ) : (
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn-primary" onClick={onAddProduct}>
            Cargar un producto
          </button>
          <Link href="/dashboard" className="btn-neutral">
            Ir al panel
          </Link>
        </div>
      )}
    </section>
  )
}
