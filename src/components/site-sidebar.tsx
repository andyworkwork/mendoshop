'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useState } from 'react'
import { signOutAction } from '@/app/actions/shop'
import { MendoshopLogoLink } from '@/components/mendoshop-logo'
import { ThemeToggle } from '@/components/theme-toggle'

const links = [
  { href: '/', label: 'Tiendas', icon: 'stores' },
  { href: '/precios', label: 'Precios', icon: 'prices' },
  { href: '/promo', label: 'Promo', icon: 'promo' },
] as const

function SidebarIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    stores: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 10h18M8 4v6m8-6v6M8 14h3m2 0h3" /></>,
    prices: <><path d="M12 2v20m5-16H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></>,
    promo: <><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" /></>,
    shop: <><path d="M3 10h18l-1.5-6h-15L3 10Z" /><path d="M5 10v10h14V10M9 20v-6h6v6M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" /></>,
    login: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-6" /></>,
    create: <><path d="M12 5v14M5 12h14" /><circle cx="12" cy="12" r="9" /></>,
    admin: <><path d="M12 3 20 7v5c0 5-3.4 8-8 9-4.6-1-8-4-8-9V7l8-4Z" /><path d="m9 12 2 2 4-4" /></>,
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-[19px] w-[19px] shrink-0">{paths[name]}</svg>
}

export function SiteSidebar({
  loggedIn,
  hasShop,
  admin,
  shopName,
  adminPanel = false,
}: {
  loggedIn: boolean
  hasShop: boolean
  admin: boolean
  shopName: string | null
  adminPanel?: boolean
}) {
  const pathname = usePathname()
  const [expanded, setExpanded] = useState(false)

  if (pathname.startsWith('/dashboard') || (pathname.startsWith('/admin') && !adminPanel)) return null

  return (
    <aside className={`site-global-sidebar fixed inset-y-0 left-0 z-50 flex flex-col border-r border-zinc-800 bg-zinc-950/95 p-2 text-zinc-100 shadow-xl backdrop-blur-xl transition-[width] duration-200 sm:p-3 ${expanded ? 'w-60' : 'w-[4.5rem]'}`}>
      <div className={`flex min-h-[4.75rem] items-center border-b border-zinc-800 pb-2 ${expanded ? 'gap-3 px-1' : 'flex-col justify-center gap-1'}`}>
        <MendoshopLogoLink size={40} priority className="h-10 w-10 shrink-0" />
        {shopName && <p title={shopName} className={`font-semibold text-zinc-100 ${expanded ? 'truncate text-sm' : 'line-clamp-2 max-w-full text-center text-[10px] leading-tight'}`}>{shopName}</p>}
      </div>

      <button type="button" onClick={() => setExpanded((value) => !value)} aria-label={expanded ? 'Contraer menú' : 'Expandir menú'} aria-expanded={expanded} className={`site-sidebar-toggle mt-2 flex h-9 items-center rounded-xl text-zinc-300 hover:bg-white/10 hover:text-white ${expanded ? 'justify-end px-3' : 'justify-center'}`} title={expanded ? 'Contraer menú' : 'Expandir menú'}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`h-5 w-5 transition-transform ${expanded ? '' : 'rotate-180'}`}><path d="m14 18-6-6 6-6" /><path d="M20 12H8" /></svg>
      </button>

      <nav className="mt-2 space-y-0.5" aria-label="Navegación principal">
        {links.map((item) => {
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(`${item.href}/`))
          return (
            <Link key={item.href} href={item.href} aria-current={active ? 'page' : undefined} title={expanded ? undefined : item.label} className={`site-sidebar-link ${expanded ? '' : 'justify-center px-0'} ${active ? 'site-sidebar-link--active' : ''}`}>
              <SidebarIcon name={item.icon} />
              {expanded && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      <div className={`mt-auto space-y-0.5 border-t border-zinc-800 pt-2 ${expanded ? '' : 'flex flex-col items-center'}`}>
        {hasShop && <Link href="/dashboard" title={expanded ? undefined : 'Mi tienda'} className={`site-sidebar-link ${expanded ? '' : 'justify-center px-0'}`}><SidebarIcon name="shop" />{expanded && <span>Mi tienda</span>}</Link>}
        {admin && <Link href="/admin" title={expanded ? undefined : 'Administración'} className={`site-sidebar-link ${expanded ? '' : 'justify-center px-0'}`}><SidebarIcon name="admin" />{expanded && <span>Administración</span>}</Link>}
        {loggedIn ? (
          <>
            {!hasShop && <Link href="/registro" title={expanded ? undefined : 'Crear mi tienda'} className={`site-sidebar-link site-sidebar-link--cta ${expanded ? '' : 'justify-center px-0'}`}><SidebarIcon name="create" />{expanded && <span>Crear mi tienda</span>}</Link>}
            <div className={`flex min-h-10 items-center ${expanded ? 'justify-between px-3' : 'justify-center'}`} title="Cambiar tema">
              <ThemeToggle />
              {expanded && <span className="text-sm text-zinc-400">Modo claro/oscuro</span>}
            </div>
            <form action={signOutAction}>
              <button type="submit" title={expanded ? undefined : 'Salir'} className={`site-sidebar-link w-full ${expanded ? 'text-left' : 'justify-center px-0'}`}><SidebarIcon name="login" />{expanded && <span>Salir</span>}</button>
            </form>
          </>
        ) : (
          <>
            <Link href="/login" title={expanded ? undefined : 'Entrar'} className={`site-sidebar-link ${expanded ? '' : 'justify-center px-0'}`}><SidebarIcon name="login" />{expanded && <span>Entrar</span>}</Link>
            <div className={`flex min-h-10 items-center ${expanded ? 'justify-between px-3' : 'justify-center'}`} title="Cambiar tema">
              <ThemeToggle />
              {expanded && <span className="text-sm text-zinc-400">Modo claro/oscuro</span>}
            </div>
            <Link href="/registro" title={expanded ? undefined : 'Crear mi tienda'} className={`site-sidebar-link site-sidebar-link--cta ${expanded ? '' : 'justify-center px-0'}`}><SidebarIcon name="create" />{expanded && <span>Crear mi tienda</span>}</Link>
          </>
        )}
      </div>
    </aside>
  )
}
