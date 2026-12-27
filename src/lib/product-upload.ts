import type { SupabaseClient } from '@supabase/supabase-js'
import { compressImageForUpload } from '@/lib/image-compress'
import { pathsToRemove, productImagePaths } from '@/lib/product-images'
import { SHOP_IMAGES_CACHE_CONTROL } from '@/lib/storage-cache'

/** Comprime, sube y vincula la foto. Lanza si falla; el producto queda como estaba. */
export async function uploadProductPhoto(
  sb: SupabaseClient,
  shopId: string,
  productId: string,
  file: File,
): Promise<void> {
  const { data: existing } = await sb
    .from('products')
    .select('image_path')
    .eq('id', productId)
    .maybeSingle()
  const { main, thumb } = productImagePaths(shopId, productId)

  // La foto anterior se reemplaza recién cuando la nueva ya está lista para subir.
  const [mainFile, thumbFile] = await Promise.all([
    compressImageForUpload(file, 'main'),
    compressImageForUpload(file, 'thumb'),
  ])
  const opts = {
    upsert: true,
    contentType: 'image/webp',
    cacheControl: SHOP_IMAGES_CACHE_CONTROL,
  } as const

  const { error: upMain } = await sb.storage.from('shop-images').upload(main, mainFile, opts)
  if (upMain) throw upMain
  const { error: upThumb } = await sb.storage.from('shop-images').upload(thumb, thumbFile, opts)
  if (upThumb) throw upThumb
  const { error: dbErr } = await sb.from('products').update({ image_path: main }).eq('id', productId)
  if (dbErr) throw dbErr

  const obsolete = pathsToRemove(shopId, productId, existing?.image_path ?? null).filter(
    (path) => path !== main && path !== thumb,
  )
  if (obsolete.length > 0) await sb.storage.from('shop-images').remove(obsolete)
}
