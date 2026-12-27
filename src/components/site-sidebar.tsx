'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { signOutAction } from '@/app/actions/shop'
import { MendoshopLogoLink, MendoshopWordmark } from '@/components/mendoshop-logo'
import { useCloseNavOnNavigate } from '@/hooks/use-close-nav-on-navigate'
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
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-5 w-5 shrink-0">{paths[name]}</svg>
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
  const disclosureRef = useCloseNavOnNavigate()
  if (pathname.startsWith('/dashboard') || (pathname.startsWith('/admin') && !adminPanel)) return null

  return (
    <aside className="app-nav app-nav--site">
      <div className="app-nav__brand">
        <MendoshopLogoLink size={40} />
        <div className="app-nav__brand-copy min-w-0">
          <p className="app-nav__shop-name"><MendoshopWordmark /></p>
          {shopName && <p title={shopName} className="app-nav__caption truncate">{shopName}</p>}
        </div>
      </div>

      <details ref={disclosureRef} className="app-nav__disclosure">
        <summary aria-label="Menú de navegación" title="Mostrar u ocultar menú" className="app-nav__toggle">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden className="app-nav__icon-menu h-6 w-6"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="app-nav__icon-rail h-5 w-5"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16m4-8h5m-3-2 3 2-3 2" /></svg>
        </summary>
      </details>

      <nav id="site-sidebar-navigation" className="app-nav__group space-y-1" aria-label="Navegación principal">
        {links.map((item) => {
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(`${item.href}/`))
          return (
            <Link key={item.href} href={item.href} aria-current={active ? 'page' : undefined} aria-label={item.label} title={item.label} className={`app-nav__link ${active ? 'app-nav__link--active' : ''}`}>
              <SidebarIcon name={item.icon} />
              <span className="app-nav__label">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="app-nav__group space-y-1">
        {hasShop && <Link href="/dashboard" title="Mi tienda" aria-label="Mi tienda" className="app-nav__link"><SidebarIcon name="shop" /><span className="app-nav__label">Mi tienda</span></Link>}
        {admin && <Link href="/admin" title="Administración" aria-label="Administración" className="app-nav__link"><SidebarIcon name="admin" /><span className="app-nav__label">Administración</span></Link>}
        {loggedIn ? (
          <>
            {!hasShop && <Link href="/registro" title="Crear mi tienda" aria-label="Crear mi tienda" className="app-nav__link app-nav__link--cta"><SidebarIcon name="create" /><span className="app-nav__label">Crear mi tienda</span></Link>}
            <ThemeToggle />
            <form action={signOutAction}>
              <button type="submit" title="Salir" aria-label="Salir" className="app-nav__link"><SidebarIcon name="logout" /><span className="app-nav__label">Salir</span></button>
            </form>
          </>
        ) : (
          <>
            <Link href="/login" title="Entrar" aria-label="Entrar" className="app-nav__link"><SidebarIcon name="login" /><span className="app-nav__label">Entrar</span></Link>
            <ThemeToggle />
            <Link href="/registro" title="Crear mi tienda" aria-label="Crear mi tienda" className="app-nav__link app-nav__link--cta"><SidebarIcon name="create" /><span className="app-nav__label">Crear mi tienda</span></Link>
          </>
        )}
      </div>
    </aside>
  )
}
