import Link from 'next/link'
import { PLAN_LIMITS } from '@/lib/plans'
import type { ShopRow } from '@/types/shop'

export function StorePoweredBy({ shop }: { shop: ShopRow }) {
  if (!PLAN_LIMITS[shop.plan].showPoweredBy) return null

  const href = shop.slug
    ? `/registro?ref=${encodeURIComponent(shop.slug)}`
    : '/registro'

  return (
    <div className="py-4 text-center">
      <p className="store-vitrina-title-text text-sm">
        Tienda creada con{' '}
        <Link
          href={href}
          className="font-semibold underline underline-offset-2"
        >
          Mendoshop
        </Link>
        {'. '}
        <Link href={href} className="underline underline-offset-2">
          Creá la tuya gratis
        </Link>
      </p>
    </div>
  )
}
