import { notFound } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { fetchShopBySlug } from '@/lib/shops'
import { fetchCategoriesWithNested } from '@/lib/fetch-catalog'
import { isShopSubscriptionActive, planHasViewCount } from '@/lib/plans'
import { recordShopViewIfAllowed } from '@/lib/shop-views'
import { JsonLd } from '@/components/json-ld'
import { shopJsonLd } from '@/lib/seo'
import { Storefront } from '@/components/storefront'

type Props = {
  params: Promise<{ slug: string }>
  /** `?producto=id` abre ese producto (lo usa el buscador de la home). */
  searchParams: Promise<{ producto?: string | string[] }>
}

/** Caché hasta que el dueño guarda cambios (revalidatePath en panel). */
export const revalidate = false

export default async function ShopPage({ params, searchParams }: Props) {
  const [{ slug }, { producto }] = await Promise.all([params, searchParams])
  const supabase = await createClient()
  const shop = await fetchShopBySlug(supabase, slug)

  if (!shop || !shop.active || !isShopSubscriptionActive(shop.plan_until)) {
    notFound()
  }

  if (planHasViewCount(shop.plan)) {
    await recordShopViewIfAllowed(shop.id, await headers())
  }

  const categories = await fetchCategoriesWithNested(supabase, shop.id)
  return (
    <>
      <JsonLd data={shopJsonLd(shop, categories)} />
      <Storefront
        shop={shop}
        categories={categories}
        initialProductId={typeof producto === 'string' ? producto : undefined}
      />
    </>
  )
}
