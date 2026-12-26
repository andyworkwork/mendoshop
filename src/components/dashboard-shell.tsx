'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { MendoshopLogoLink } from '@/components/mendoshop-logo'
import { signOutAction } from '@/app/actions/shop'
import { shopPublicUrl } from '@/lib/publicUrl'
import type { ShopRow } from '@/types/shop'

const links = [
  { href: '/dashboard', label: 'Inicio', icon: 'home' },
  { href: '/dashboard/editar-tienda', label: 'Diseño', icon: 'design' },
  { href: '/dashboard/catalog', label: 'Productos', icon: 'products' },
  { href: '/dashboard/settings', label: 'Pedidos y contacto', icon: 'contact' },
  { href: '/dashboard/mis-redes', label: 'Compartir', icon: 'share' },
  { href: '/dashboard/account', label: 'Cuenta', icon: 'account' },
] as const

function DashboardNavIcon({ name }: { name: (typeof links)[number]['icon'] }) {
  const paths = {
    home: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    design: <><path d="m4 16 9.8-9.8a2.8 2.8 0 0 1 4 4L8 20H4v-4Z" /><path d="m12.5 7.5 4 4" /></>,
    products: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    contact: <><path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M9 7h6M9 11h6M9 15h3" /></>,
    share: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.7 10.5 6.6-4M8.7 13.5l6.6 4" /></>,
    account: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-[18px] w-[18px] shrink-0">{paths[name]}</svg>
}

function isNavActive(pathname: string, href: string): boolean {
  if (href === '/dashboard') return pathname === '/dashboard'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function DashboardShell({
  shop,
  platformAdmin = false,
  userEmail,
  children,
}: {
  shop: ShopRow
  platformAdmin?: boolean
  userEmail: string
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const vitrinaUrl = shopPublicUrl(shop.slug)
  const [expanded, setExpanded] = useState(false)
  const sidebarWidth = expanded ? 'md:w-64' : 'md:w-[5.25rem]'
  const contentOffset = expanded ? 'md:pl-64' : 'md:pl-[5.25rem]'

  return (
    <div className="dashboard-page-bg min-h-screen">
      <aside className={`dashboard-sidebar fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-zinc-800 bg-zinc-950 p-3 transition-[width] duration-200 md:flex ${sidebarWidth}`}>
        <div className={`flex min-h-[5.25rem] items-center border-b border-zinc-800 pb-3 ${expanded ? 'gap-3 px-1' : 'flex-col justify-center gap-2'}`}>
          <MendoshopLogoLink size={40} className="h-10 w-10 shrink-0" />
          <div className={`min-w-0 ${expanded ? '' : 'max-w-full text-center'}`} title={shop.name}>
            {expanded && <p className="text-xs text-zinc-500">Tu tienda</p>}
            <p className={`font-semibold text-zinc-100 ${expanded ? 'truncate text-sm' : 'line-clamp-2 text-[10px] leading-tight'}`}>{shop.name}</p>
          </div>
        </div>
        <button type="button" onClick={() => setExpanded((value) => !value)} aria-label={expanded ? 'Contraer menú' : 'Expandir menú'} aria-expanded={expanded} className={`dashboard-sidebar-toggle mt-3 flex h-10 items-center rounded-xl text-zinc-400 hover:bg-white/5 hover:text-zinc-100 ${expanded ? 'justify-end px-3' : 'justify-center'}`} title={expanded ? 'Contraer menú' : 'Expandir menú'}>
          <span aria-hidden>{expanded ? '‹' : '›'}</span>
        </button>
        {expanded && <p className="mb-2 mt-3 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">Administrar</p>}
        <nav className="space-y-1" aria-label="Secciones del panel">
          {links.map((l) => {
            const active = isNavActive(pathname, l.href)
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? 'page' : undefined}
                title={expanded ? undefined : l.label}
                className={`dashboard-sidebar-link ${expanded ? '' : 'justify-center px-0'} ${active ? 'dashboard-sidebar-link--active' : ''}`}
              >
                <DashboardNavIcon name={l.icon} />
                {expanded && <span>{l.label}</span>}
              </Link>
            )
          })}
        </nav>
        <div className={`mt-auto space-y-1 border-t border-zinc-800 pt-4 ${expanded ? '' : 'flex flex-col items-center'}`}>
          <a href={vitrinaUrl} target="_blank" rel="noopener noreferrer" title={expanded ? undefined : 'Ver mi tienda'} className={`dashboard-sidebar-link ${expanded ? '' : 'justify-center px-0'}`}>
            <span className="flex h-[18px] w-[18px] items-center justify-center text-base" aria-hidden>↗</span>
            {expanded && <span>Ver mi tienda</span>}
          </a>
          <Link href="/" title={expanded ? undefined : 'Sitio público'} className={`dashboard-sidebar-link ${expanded ? '' : 'justify-center px-0'}`}>
            <span className="flex h-[18px] w-[18px] items-center justify-center text-base" aria-hidden>⌂</span>
            {expanded && <span>Sitio público</span>}
          </Link>
          {platformAdmin && <Link href="/admin" title={expanded ? undefined : 'Panel admin'} className={`dashboard-sidebar-link ${expanded ? '' : 'justify-center px-0'}`}><span aria-hidden>⚙</span>{expanded && <span>Panel admin</span>}</Link>}
          {expanded && <div className="truncate px-3 pb-2 pt-3 text-xs text-zinc-500">{userEmail}</div>}
          <form action={signOutAction}>
            <button type="submit" title={expanded ? undefined : 'Salir'} className={`dashboard-sidebar-link w-full text-left ${expanded ? '' : 'justify-center px-0'}`}>{expanded ? 'Salir' : '↪'}</button>
          </form>
        </div>
      </aside>

      <div className={`min-h-screen transition-[padding] duration-200 ${contentOffset}`}>
        <header className="dashboard-mobile-header sticky top-0 z-20 border-b border-zinc-800 bg-zinc-950/95 md:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <MendoshopLogoLink size={34} className="h-[34px] w-[34px] shrink-0" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-zinc-100">{shop.name}</p>
                <p className="truncate text-[11px] text-zinc-500">{userEmail}</p>
              </div>
            </div>
            <a href={vitrinaUrl} target="_blank" rel="noopener noreferrer" className="caps-nav-btn caps-nav-btn--cta px-3 py-2">Ver tienda ↗</a>
          </div>
          <nav className="flex gap-1 overflow-x-auto border-t border-zinc-800 px-3 py-2" aria-label="Secciones del panel">
            {links.map((l) => {
              const active = isNavActive(pathname, l.href)
              return <Link key={l.href} href={l.href} aria-current={active ? 'page' : undefined} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold ${active ? 'bg-brand/15 text-brand' : 'text-zinc-400'}`}>{l.label}</Link>
            })}
          </nav>
        </header>
        <main className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  )
}
