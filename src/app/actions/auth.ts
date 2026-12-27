'use server'

import { headers } from 'next/headers'
import { clientIpFromHeaders, consumeRateLimit } from '@/lib/rate-limit'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'

/** Correo del dueño de una tienda. Uso interno del servidor: no exportar. */
async function ownerEmailForSlug(value: string): Promise<string | null> {
  const service = createServiceClient()
  const { data: shop, error: shopError } = await service
    .from('shops')
    .select('id')
    .eq('slug', value)
    .maybeSingle()
  if (shopError || !shop) return null

  const { data: memberships, error: membershipError } = await service
    .from('shop_members')
    .select('user_id')
    .eq('shop_id', shop.id)
    .eq('role', 'owner')
  if (membershipError || !memberships?.length) return null

  for (const membership of memberships) {
    const { data: user, error: userError } = await service.auth.admin.getUserById(membership.user_id)
    if (!userError && user.user.email) return user.user.email.toLowerCase()
  }
  return null
}

/** Ingreso con el usuario de la tienda: el correo del dueño nunca sale del servidor. */
export async function signInWithShopSlug(
  slug: string,
  password: string,
): Promise<{ ok: true } | { code: string }> {
  const value = String(slug).trim().toLowerCase()
  if (!value || !password) return { code: 'invalid_credentials' }

  const ip = clientIpFromHeaders(await headers())
  const [ipAllowed, slugAllowed] = await Promise.all([
    consumeRateLimit(`login-ip:${ip}`, 20, 300),
    consumeRateLimit(`login-slug:${value}:${ip}`, 8, 300),
  ])
  if (!ipAllowed || !slugAllowed) return { code: 'over_request_rate_limit' }

  // Misma respuesta si la tienda no existe o si la contraseña está mal.
  const email = await ownerEmailForSlug(value)
  if (!email) return { code: 'invalid_credentials' }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password: String(password) })
  if (error) return { code: error.code ?? 'unknown' }
  return { ok: true }
}
