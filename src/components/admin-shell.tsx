import { SiteSidebar } from '@/components/site-sidebar'
import { getSessionNavState } from '@/lib/session-nav'

export async function AdminShell({
  adminEmail,
  children,
}: {
  adminEmail: string
  children: React.ReactNode
}) {
  const navState = await getSessionNavState()
  return (
    <div className="dashboard-page-bg min-h-screen">
      <SiteSidebar {...navState} shopName={navState.shopName ?? `Admin · ${adminEmail}`} admin adminPanel />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  )
}
