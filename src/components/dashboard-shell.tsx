'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { MendoshopLogoLink } from '@/components/mendoshop-logo'
import { signOutAction } from '@/app/actions/shop'
import { shopPublicUrl } from '@/lib/publicUrl'
import { ThemeToggle } from '@/components/theme-toggle'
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

function DashboardUtilityIcon({ name }: { name: 'store' | 'home' | 'admin' | 'logout' }) {
  const paths = {
    store: <><path d="M4 10.5h16v9H4zM3 10.5l2-6h14l2 6" /><path d="M3 10.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M9 19.5v-5h6v5" /></>,
    home: <><path d="m3.5 10 8.5-7 8.5 7" /><path d="M5.5 9v11h13V9M9.5 20v-6h5v6" /></>,
    admin: <><path d="M12 3 20 7v5c0 5-3.4 8-8 9-4.6-1-8-4-8-9V7l8-4Z" /><path d="m9 12 2 2 4-4" /></>,
    logout: <><path d="M14 8l4 4-4 4M18 12H8" /><path d="M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5" /></>,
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
  return (
    <div className="dashboard-page-bg min-h-screen">
      <aside className="dashboard-sidebar fixed inset-y-0 left-0 z-30 flex w-[4.5rem] flex-col border-r border-zinc-800 bg-zinc-950 p-2 transition-[width] duration-200 sm:p-3">
        <div className="dashboard-sidebar-brand flex min-h-[4.75rem] items-center border-b border-zinc-800 pb-2">
          <MendoshopLogoLink size={40} className="h-10 w-10 shrink-0" />
          <div className="dashboard-sidebar-brand-copy min-w-0" title={shop.name}>
            <p className="dashboard-sidebar-brand-caption text-xs text-zinc-500">Tu tienda</p>
            <p className="dashboard-sidebar-shop-name font-semibold text-zinc-100">{shop.name}</p>
          </div>
        </div>
        <details className="dashboard-sidebar-disclosure mt-2">
          <summary aria-controls="dashboard-sidebar-navigation" className="dashboard-sidebar-toggle flex h-10 cursor-pointer list-none items-center rounded-xl border border-zinc-800 bg-white/[0.03] text-zinc-300 hover:bg-white/10 hover:text-white">
            <span className="dashboard-sidebar-open-label text-xs font-medium text-zinc-400">Expandir menú</span>
            <span className="dashboard-sidebar-close-label text-xs font-medium text-zinc-400">Contraer menú</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="dashboard-sidebar-toggle-icon h-5 w-5 transition-transform duration-200"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16m4-8h5m-3-2 3 2-3 2" /></svg>
          </summary>
        </details>
        <p className="dashboard-sidebar-section-label mb-1 mt-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">Administrar</p>
        <nav id="dashboard-sidebar-navigation" className="space-y-0.5" aria-label="Secciones del panel">
          {links.map((l) => {
            const active = isNavActive(pathname, l.href)
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? 'page' : undefined}
                title={l.label}
                className={`dashboard-sidebar-link ${active ? 'dashboard-sidebar-link--active' : ''}`}
              >
                <DashboardNavIcon name={l.icon} />
                <span className="dashboard-sidebar-item-label">{l.label}</span>
              </Link>
            )
          })}
        </nav>
        <div className="mt-2 space-y-0.5">
          <a href={vitrinaUrl} target="_blank" rel="noopener noreferrer" title="Ver mi tienda" className="dashboard-sidebar-link">
            <DashboardUtilityIcon name="store" />
            <span className="dashboard-sidebar-item-label">Ver mi tienda</span>
          </a>
          <Link href="/" title="Sitio público" className="dashboard-sidebar-link">
            <DashboardUtilityIcon name="home" />
            <span className="dashboard-sidebar-item-label">Sitio público</span>
          </Link>
          {platformAdmin && <Link href="/admin" title="Panel admin" className="dashboard-sidebar-link"><DashboardUtilityIcon name="admin" /><span className="dashboard-sidebar-item-label">Panel admin</span></Link>}
          <div className="dashboard-sidebar-user-email truncate px-3 pb-2 pt-3 text-xs text-zinc-500">{userEmail}</div>
          <div className="dashboard-sidebar-theme flex min-h-10 items-center" title="Cambiar tema">
            <ThemeToggle />
            <span className="dashboard-sidebar-item-label text-sm text-zinc-400">Modo claro/oscuro</span>
          </div>
          <form action={signOutAction}>
            <button type="submit" title="Salir" className="dashboard-sidebar-link w-full text-left"><DashboardUtilityIcon name="logout" /><span className="dashboard-sidebar-item-label">Salir</span></button>
          </form>
        </div>
      </aside>

      <div className="dashboard-shell-content min-h-screen pl-[4.5rem] transition-[padding] duration-200">
        <main className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  )
}
