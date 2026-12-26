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
    <div className="min-h-screen bg-zinc-950">
      <SiteSidebar {...navState} shopName={navState.shopName ?? `Admin · ${adminEmail}`} admin adminPanel />
      <main className="mx-auto max-w-6xl px-4 pb-6 pt-0 sm:pb-8 sm:pt-0">{children}</main>
    </div>
  )
}
