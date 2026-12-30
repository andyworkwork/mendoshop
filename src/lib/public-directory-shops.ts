import type { SupabaseClient } from '@supabase/supabase-js'
import { mapShopRow, publicShopName } from '@/lib/shops'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import type { ShopRow } from '@/types/shop'

export type ShopDirectoryEntry = ShopRow & {
  directory_rating?: number | null
  directory_rating_count?: number
  viewer_rating?: number | null
  viewer_authenticated?: boolean
}

/** Máximo de filas por consulta de Supabase. */
const MAX_DIRECTORY_SHOPS = 1000

/**
 * Tiendas listas para mostrar: nombre que no sea un correo y al menos un producto
 * activo con foto y precio. Las demás siguen funcionando con su link.
 */
function presentableShopsQuery(supabase: SupabaseClient, columns: string) {
  const now = new Date().toISOString()
  return supabase
    .from('shops')
    .select(`${columns}, products!inner(id)`)
    .eq('active', true)
    .or(`plan_until.is.null,plan_until.gt."${now}"`)
    .not('name', 'ilike', '%_@_%._%')
    .eq('products.active', true)
    .gt('products.price', 0)
    .not('products.image_path', 'is', null)
    .limit(1, { referencedTable: 'products' })
}

/** Tiendas para el sitemap (hasta 1000, el máximo por consulta de Supabase). */
export async function fetchSitemapShops(): Promise<{ slug: string; updated_at: string }[]> {
  const { data, error } = await presentableShopsQuery(await createClient(), 'slug, updated_at')
    .order('updated_at', { ascending: false })
    .limit(1000)

  if (error) {
    console.error('fetchSitemapShops', error.message)
    return []
  }
  return data as unknown as { slug: string; updated_at: string }[]
}

/**
 * Todas las tiendas activas con plan vigente, por relevancia: destacadas en el admin,
 * con algún producto completo (foto y precio), plan Pro y más visitas.
 */
async function queryPublicDirectoryShops(supabase: SupabaseClient): Promise<ShopRow[]> {
  const now = new Date().toISOString()
  const { data, error } = await supabase
    .from('shops')
    .select('*, products(id)')
    .eq('active', true)
    .or(`plan_until.is.null,plan_until.gt."${now}"`)
    .eq('products.active', true)
    .gt('products.price', 0)
    .not('products.image_path', 'is', null)
    .limit(1, { referencedTable: 'products' })
    .order('featured', { ascending: false })
    .order('view_count', { ascending: false })
    .limit(MAX_DIRECTORY_SHOPS)

  if (error) {
    console.error('queryPublicDirectoryShops', error.message)
    return []
  }

  return (data ?? [])
    .map((row) => {
      const shop = mapShopRow(row as Record<string, unknown>)
      return {
        shop: { ...shop, name: publicShopName(shop) },
        ready: ((row.products as unknown[] | null) ?? []).length > 0,
      }
    })
    .sort(
      (a, b) =>
        Number(b.shop.featured) - Number(a.shop.featured) ||
        Number(b.ready) - Number(a.ready) ||
        Number(b.shop.plan === 'pro') - Number(a.shop.plan === 'pro') ||
        b.shop.view_count - a.shop.view_count,
    )
    .map(({ shop }) => shop)
}

/** Tiendas visibles en el directorio público (RLS shops_public_read; visitantes sin login). */
export async function fetchPublicDirectoryShops(): Promise<ShopDirectoryEntry[]> {
  const supabase = await createClient()
  const publicRows = await queryPublicDirectoryShops(supabase)
  const shops = publicRows.length > 0 ? publicRows : await getDirectoryFallback()
  if (shops.length === 0) return shops

  const { data: userResult } = await supabase.auth.getUser()
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!serviceKey) return shops.map((shop) => ({ ...shop, viewer_authenticated: Boolean(userResult.user) }))

  const service = createServiceClient()
  const { data: ratingRows, error: ratingError } = await service
    .from('shop_ratings').select('shop_id, rating')
  if (ratingError) {
    // The migration may not have been applied yet; keep the public directory usable.
    if (!ratingError.message.includes('shop_ratings')) console.error('fetchPublicDirectoryRatings', ratingError.message)
    return shops.map((shop) => ({ ...shop, viewer_authenticated: Boolean(userResult.user) }))
  }

  const totals = new Map<string, { sum: number; count: number }>()
  for (const row of ratingRows ?? []) {
    const current = totals.get(row.shop_id) ?? { sum: 0, count: 0 }
    current.sum += Number(row.rating)
    current.count += 1
    totals.set(row.shop_id, current)
  }

  let ownRatings: Record<string, number> = {}
  if (userResult.user) {
    const { data, error } = await supabase.from('shop_ratings').select('shop_id, rating').eq('user_id', userResult.user.id)
    if (!error) ownRatings = Object.fromEntries((data ?? []).map((row) => [row.shop_id, Number(row.rating)]))
  }

  return shops.map((shop) => {
    const total = totals.get(shop.id)
    return { ...shop, directory_rating: total ? total.sum / total.count : null, directory_rating_count: total?.count ?? 0, viewer_rating: ownRatings[shop.id] ?? null, viewer_authenticated: Boolean(userResult.user) }
  })
}

async function getDirectoryFallback(): Promise<ShopRow[]> {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!serviceKey) return []
  return queryPublicDirectoryShops(createServiceClient())
}
