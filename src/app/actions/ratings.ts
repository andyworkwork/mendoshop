'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function saveShopRating(shopId: string, rating: number) {
  if (!/^[0-9a-f-]{36}$/i.test(shopId) || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: 'La calificación no es válida.' }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Iniciá sesión para calificar una tienda.' }

  const { error } = await supabase
    .from('shop_ratings')
    .upsert({ shop_id: shopId, user_id: user.id, rating, updated_at: new Date().toISOString() }, { onConflict: 'shop_id,user_id' })

  if (error) {
    console.error('saveShopRating', error.message)
    return { error: 'No se pudo guardar la calificación. Probá de nuevo.' }
  }

  revalidatePath('/')
  return { ok: true }
}
