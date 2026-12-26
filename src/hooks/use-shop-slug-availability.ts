'use client'

import { useEffect, useState } from 'react'
import { checkShopSlugAvailable } from '@/app/actions/register'
import { slugify } from '@/lib/format'
import { friendlyError } from '@/lib/friendly-error'
import { SHOP_SLUG_TAKEN_MESSAGE } from '@/lib/shop-slug'

export function useShopSlugAvailability(slug: string) {
  const cleanSlug = slugify(slug)
  const [slugTaken, setSlugTaken] = useState(false)
  const [slugChecking, setSlugChecking] = useState(false)
  const [slugCheckFailed, setSlugCheckFailed] = useState(false)

  useEffect(() => {
    if (cleanSlug.length < 3) {
      setSlugTaken(false)
      setSlugChecking(false)
      return
    }

    let cancelled = false
    setSlugChecking(true)
    setSlugCheckFailed(false)
    const timer = setTimeout(() => {
      void checkShopSlugAvailable(cleanSlug)
        .catch(() => ({ error: 'sin conexión' }))
        .then((res) => {
          if (cancelled) return
          setSlugChecking(false)
          if ('error' in res) {
            // Se puede seguir: el link se vuelve a verificar antes de crear la tienda.
            setSlugTaken(false)
            setSlugCheckFailed(true)
            return
          }
          setSlugTaken(!res.available)
        })
    }, 400)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [cleanSlug])

  return { cleanSlug, slugTaken, slugChecking, slugCheckFailed, slugTakenMessage: SHOP_SLUG_TAKEN_MESSAGE }
}

export async function assertShopSlugAvailable(slug: string): Promise<string | null> {
  const cleanSlug = slugify(slug)
  if (cleanSlug.length < 3) {
    return 'El link de tu tienda debe tener al menos 3 caracteres (solo letras, números y guiones).'
  }
  let res: Awaited<ReturnType<typeof checkShopSlugAvailable>>
  try {
    res = await checkShopSlugAvailable(cleanSlug)
  } catch (e) {
    return friendlyError(e, 'No pudimos verificar el link. Probá de nuevo.')
  }
  if ('error' in res) return res.error
  if (!res.available) return SHOP_SLUG_TAKEN_MESSAGE
  return null
}
