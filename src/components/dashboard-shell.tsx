'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { MendoshopLogoLink } from '@/components/mendoshop-logo'
import { signOutAction } from '@/app/actions/shop'
import { shopPublicUrl } from '@/lib/publicUrl'
import { useCloseNavOnNavigate } from '@/hooks/use-close-nav-on-navigate'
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
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-5 w-5 shrink-0">{paths[name]}</svg>
}

function DashboardUtilityIcon({ name }: { name: 'store' | 'home' | 'admin' | 'logout' }) {
  const paths = {
    store: <><path d="M4 10.5h16v9H4zM3 10.5l2-6h14l2 6" /><path d="M3 10.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M9 19.5v-5h6v5" /></>,
    home: <><path d="m3.5 10 8.5-7 8.5 7" /><path d="M5.5 9v11h13V9M9.5 20v-6h5v6" /></>,
    admin: <><path d="M12 3 20 7v5c0 5-3.4 8-8 9-4.6-1-8-4-8-9V7l8-4Z" /><path d="m9 12 2 2 4-4" /></>,
    logout: <><path d="M14 8l4 4-4 4M18 12H8" /><path d="M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5" /></>,
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-5 w-5 shrink-0">{paths[name]}</svg>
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
  const disclosureRef = useCloseNavOnNavigate()
  const vitrinaUrl = shopPublicUrl(shop.slug)
  return (
    <div className="dashboard-page-bg min-h-screen">
      <aside className="app-nav">
        <div className="app-nav__brand">
          <MendoshopLogoLink size={40} />
          <div className="app-nav__brand-copy min-w-0" title={shop.name}>
            <p className="app-nav__caption">Tu tienda</p>
            <p className="app-nav__shop-name">{shop.name}</p>
          </div>
        </div>
        <details ref={disclosureRef} className="app-nav__disclosure">
          <summary aria-label="Menú del panel" title="Mostrar u ocultar menú" className="app-nav__toggle">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden className="app-nav__icon-menu h-6 w-6"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="app-nav__icon-rail h-5 w-5"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16m4-8h5m-3-2 3 2-3 2" /></svg>
          </summary>
        </details>
        <nav id="dashboard-sidebar-navigation" className="app-nav__group space-y-1" aria-label="Secciones del panel">
          {links.map((l) => {
            const active = isNavActive(pathname, l.href)
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? 'page' : undefined}
                title={l.label}
                aria-label={l.label}
                className={`app-nav__link ${active ? 'app-nav__link--active' : ''}`}
              >
                <DashboardNavIcon name={l.icon} />
                <span className="app-nav__label">{l.label}</span>
              </Link>
            )
          })}
        </nav>
        <div className="app-nav__group space-y-1">
          <a href={vitrinaUrl} target="_blank" rel="noopener noreferrer" title="Ver mi tienda" aria-label="Ver mi tienda" className="app-nav__link">
            <DashboardUtilityIcon name="store" />
            <span className="app-nav__label">Ver mi tienda</span>
          </a>
          <Link href="/" title="Sitio público" aria-label="Sitio público" className="app-nav__link">
            <DashboardUtilityIcon name="home" />
            <span className="app-nav__label">Sitio público</span>
          </Link>
          {platformAdmin && <Link href="/admin" title="Panel admin" aria-label="Panel admin" className="app-nav__link"><DashboardUtilityIcon name="admin" /><span className="app-nav__label">Panel admin</span></Link>}
          <div className="app-nav__email">{userEmail}</div>
          <ThemeToggle />
          <form action={signOutAction}>
            <button type="submit" title="Salir" aria-label="Salir" className="app-nav__link"><DashboardUtilityIcon name="logout" /><span className="app-nav__label">Salir</span></button>
          </form>
        </div>
      </aside>

      <div className="min-h-screen">
        <main className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  )
}
