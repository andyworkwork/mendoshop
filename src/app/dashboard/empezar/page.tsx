import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { OnboardingWizard } from '@/components/onboarding-wizard'
import { requireDashboardShop } from '@/lib/dashboard'
import { countProducts, fetchCategoriesWithNested } from '@/lib/fetch-catalog'
import { isTemplateOnboardingDoneFromCookie } from '@/lib/first-steps'
import { isDesignChosen, type OnboardingStep } from '@/lib/onboarding'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Prepará tu tienda' }

type Props = { searchParams: Promise<{ paso?: string | string[] }> }

export default async function EmpezarPage({ searchParams }: Props) {
  const { paso } = await searchParams
  const shop = await requireDashboardShop()
  const supabase = await createClient()
  const categories = await fetchCategoriesWithNested(supabase, shop.id, { includeInactive: true })
  const designChosen = isDesignChosen(
    shop.theme.templateId,
    isTemplateOnboardingDoneFromCookie(await cookies(), shop.id),
  )
  const pending: OnboardingStep = !designChosen
    ? 'diseno'
    : countProducts(categories) === 0
      ? 'producto'
      : 'listo'
  const initialStep: OnboardingStep =
    paso === 'diseno' || paso === 'producto' || paso === 'listo' ? paso : pending

  return (
    <OnboardingWizard
      shop={shop}
      initialCategories={categories}
      initialStep={initialStep}
      designChosen={designChosen}
    />
  )
}
