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
    stores: <><path d="M4 10.5h16v9H4zM3 10.5l2-6h14l2 6" /><path d="M3 10.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M9 19.5v-5h6v5" /></>,
    prices: <><path d="M12 2.75v18.5" /><path d="M17.5 6.5c-.8-1.5-2.7-2.5-5.4-2.5-3 0-5.1 1.5-5.1 3.8 0 5.2 10 2.1 10 7.2 0 2.4-2.1 4-5.2 4-2.5 0-4.6-.9-5.8-2.6" /></>,
    promo: <><path d="m12 3 2.5 5.1 5.7.8-4.1 4 .9 5.7-5-2.7-5 2.7.9-5.7-4.1-4 5.7-.8L12 3Z" /><path d="m18.5 3 .6 1.3 1.4.2-1 .9.2 1.4-1.2-.7-1.2.7.2-1.4-1-.9 1.4-.2.6-1.3Z" /></>,
    shop: <><path d="M3 10h18l-1.5-6h-15L3 10Z" /><path d="M5 10v10h14V10M9 20v-6h6v6M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" /></>,
    login: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M13 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5" /></>,
    logout: <><path d="M14 8l4 4-4 4M18 12H8" /><path d="M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5" /></>,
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
    <aside data-expanded={expanded} className={`site-global-sidebar fixed inset-y-0 left-0 z-50 flex flex-col border-r border-zinc-800 bg-zinc-950/95 p-2 text-zinc-100 shadow-xl backdrop-blur-xl transition-[width] duration-200 sm:p-3 ${expanded ? 'w-60' : 'w-[4.5rem]'}`}>
      <div className={`flex min-h-[4.75rem] items-center border-b border-zinc-800 pb-2 ${expanded ? 'gap-3 px-1' : 'flex-col justify-center gap-1'}`}>
        <MendoshopLogoLink size={40} priority className="h-10 w-10 shrink-0" />
        {shopName && <p title={shopName} className={`font-semibold text-zinc-100 ${expanded ? 'truncate text-sm' : 'line-clamp-2 max-w-full text-center text-[10px] leading-tight'}`}>{shopName}</p>}
      </div>

      <button type="button" onClick={() => {
        const nextExpanded = !expanded
        setExpanded(nextExpanded)
        document.body.style.setProperty('--site-sidebar-width', nextExpanded ? '15rem' : '4.5rem')
      }} aria-label={expanded ? 'Contraer menú' : 'Expandir menú'} aria-expanded={expanded} aria-controls="site-sidebar-navigation" className={`site-sidebar-toggle mt-2 flex h-10 items-center rounded-xl border border-zinc-800 bg-white/[0.03] text-zinc-300 hover:bg-white/10 hover:text-white ${expanded ? 'justify-between px-3' : 'justify-center'}`} title={expanded ? 'Contraer menú' : 'Expandir menú'}>
        {expanded && <span className="text-xs font-medium text-zinc-400">Contraer menú</span>}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`h-5 w-5 transition-transform duration-200 ${expanded ? '' : 'rotate-180'}`}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16m4-8h5m-3-2 3 2-3 2" /></svg>
      </button>

      <nav id="site-sidebar-navigation" className="mt-2 space-y-0.5" aria-label="Navegación principal">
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

      <div className={`mt-2 space-y-0.5 ${expanded ? '' : 'flex flex-col items-center'}`}>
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
              <button type="submit" title={expanded ? undefined : 'Salir'} className={`site-sidebar-link w-full ${expanded ? 'text-left' : 'justify-center px-0'}`}><SidebarIcon name="logout" />{expanded && <span>Salir</span>}</button>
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
