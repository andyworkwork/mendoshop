import { createClient } from '@supabase/supabase-js'
import { NextResponse, type NextRequest } from 'next/server'
import { accentInsensitivePattern, matchesTerms, searchTerms, type ProductSearchResult } from '@/lib/search'
import { publicShopName } from '@/lib/shops'

const MAX_CANDIDATES = 100
const MAX_RESULTS = 24

type Row = Omit<ProductSearchResult, 'shop_slug' | 'shop_name'> & {
  shops: { slug: string; name: string; featured: boolean }
}

/** Busca productos en todas las tiendas visibles. Sin sesión: la respuesta es igual para todos y se cachea. */
export async function GET(req: NextRequest) {
  const terms = searchTerms(req.nextUrl.searchParams.get('q') ?? '')
  if (terms.length === 0) return NextResponse.json({ products: [] })

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  )

  let query = supabase
    .from('products')
    .select(
      'id, name, price, image_path, image_focus_x, image_focus_y, updated_at, shops!inner(slug, name, featured)',
    )
    .eq('active', true)
    .eq('shops.active', true)
    .or(`plan_until.is.null,plan_until.gt."${new Date().toISOString()}"`, { referencedTable: 'shops' })
  for (const term of terms) {
    const pattern = accentInsensitivePattern(term)
    query = query.or(`name.imatch."${pattern}",description.imatch."${pattern}"`)
  }

  const { data, error } = await query.order('detail_view_count', { ascending: false }).limit(MAX_CANDIDATES)
  if (error) {
    console.error('buscar', error.message)
    return NextResponse.json({ error: 'No se pudo buscar.' }, { status: 500 })
  }

  // Primero los que coinciden por nombre; entre esos, los de tiendas destacadas.
  const products: ProductSearchResult[] = (data as unknown as Row[])
    .map((row) => ({ row, byName: matchesTerms(row.name, terms) }))
    .sort(
      (a, b) =>
        Number(b.byName) - Number(a.byName) || Number(b.row.shops.featured) - Number(a.row.shops.featured),
    )
    .slice(0, MAX_RESULTS)
    .map(({ row: { shops, ...product } }) => ({
      ...product,
      price: Number(product.price),
      shop_slug: shops.slug,
      shop_name: publicShopName(shops),
    }))

  return NextResponse.json(
    { products },
    { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } },
  )
}
