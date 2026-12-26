'use server'

import { createServiceClient } from '@/lib/supabase/service'

/** Resolve a public shop slug to its owner email without exposing that email to the browser. */
export async function resolveLoginEmail(identifier: string): Promise<string | null> {
  const value = identifier.trim().toLowerCase()
  if (!value || value.includes('@')) return value || null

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
