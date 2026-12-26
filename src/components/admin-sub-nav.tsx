'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [
  { href: '/admin', label: 'Todas las tiendas' },
  { href: '/admin/marketing', label: 'Marketing' },
  { href: '/admin/plantillas', label: 'Plantillas home' },
  { href: '/admin/crear-cuenta', label: 'Crear cuenta' },
  { href: '/admin/historial-planes', label: 'Historial de planes' },
  { href: '/admin/gasto', label: 'Gasto' },
] as const

export function AdminSubNav() {
  const pathname = usePathname()

  return (
    <nav
      className="scrollbar-none flex gap-1 overflow-x-auto border-b border-zinc-800 pb-2"
      aria-label="Secciones de administración"
    >
      {LINKS.map(({ href, label }) => {
        const isActive =
          href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(`${href}/`)
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? 'page' : undefined}
            className={`caps-nav-btn ${isActive ? 'caps-nav-btn--active' : 'caps-nav-btn--ghost'}`}
          >
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
