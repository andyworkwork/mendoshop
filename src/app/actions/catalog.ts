'use server'

import { createClient } from '@/lib/supabase/server'
import { SANITIZE_LIMITS, sanitizeMultilineTextOrNull } from '@/lib/sanitize'
import { revalidatePath } from 'next/cache'

const SAVE_ERROR = 'No pudimos guardar los detalles. Probá de nuevo.'

export async function updateProductDetails(
  shopId: string,
  productId: string,
  details: string | null,
): Promise<{ ok: true } | { error: string }> {
  const supabase = await createClient()
  const text = sanitizeMultilineTextOrNull(details, SANITIZE_LIMITS.productDetails)

  const { data: row, error: fetchErr } = await supabase
    .from('products')
    .select('id, shop_id')
    .eq('id', productId)
    .eq('shop_id', shopId)
    .maybeSingle()

  if (fetchErr) {
    console.error(fetchErr)
    return { error: SAVE_ERROR }
  }
  if (!row) return { error: 'Producto no encontrado.' }

  const { error } = await supabase
    .from('products')
    .update({ product_details: text })
    .eq('id', productId)
    .eq('shop_id', shopId)

  if (error) {
    console.error(error)
    return { error: SAVE_ERROR }
  }

  const { data: shop } = await supabase.from('shops').select('slug').eq('id', shopId).maybeSingle()
  if (shop?.slug) revalidatePath(`/tienda/${shop.slug}`)

  revalidatePath('/dashboard/catalog')
  return { ok: true }
}
