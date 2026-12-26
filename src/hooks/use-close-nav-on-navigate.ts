'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

/** En móvil el menú se despliega sobre la página: se cierra al cambiar de ruta. */
export function useCloseNavOnNavigate() {
  const ref = useRef<HTMLDetailsElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    if (ref.current?.open && window.matchMedia('(max-width: 767px)').matches) {
      ref.current.open = false
    }
  }, [pathname])

  return ref
}
