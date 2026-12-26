import { Suspense } from 'react'
import { StoreEditor } from '@/components/store-editor'
import { requireDashboardShop } from '@/lib/dashboard'
import { isTemplateOnboardingDoneFromCookie } from '@/lib/first-steps'
import { countProducts, fetchCategoriesWithNested } from '@/lib/fetch-catalog'
import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'

export default async function EditarTiendaPage() {
  const shop = await requireDashboardShop()
  const supabase = await createClient()
  const cookieStore = await cookies()
  const templateOnboardingDone = isTemplateOnboardingDoneFromCookie(cookieStore, shop.id)
  const categories = await fetchCategoriesWithNested(supabase, shop.id, { includeInactive: true })
  const productCount = countProducts(categories)

  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">Cargando editor…</p>}>
      <div className="space-y-2">
        <div>
          <h1 className="text-2xl font-bold">Diseño de tu tienda</h1>
          <p className="mt-1 text-sm text-zinc-400">Probá cambios en la vista previa. Podés actualizar colores, portada y productos destacados.</p>
        </div>
        <StoreEditor
          shop={shop}
          categories={categories}
          productCount={productCount}
          templateOnboardingDone={templateOnboardingDone}
        />
      </div>
    </Suspense>
  )
}
