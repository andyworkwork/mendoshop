import { pageMetadata } from '@/lib/seo'
import { redirect } from 'next/navigation'
import { RegisterForm } from '@/components/register-form'
import { CompleteRegistrationForm } from '@/components/complete-registration-form'
import { MendoshopPageBackground } from '@/components/mendoshop-page-background'
import { SiteHeader } from '@/components/site-header'
import { isPlatformAdmin } from '@/lib/admin'
import { isPendingShopComplete, pendingShopFromMetadata } from '@/lib/pending-registration'
import { createClient } from '@/lib/supabase/server'
import { fetchUserShops } from '@/lib/shops'

type Props = { searchParams: Promise<{ ref?: string }> }

export const metadata = pageMetadata({
  title: 'Creá tu tienda online gratis | Mendoshop',
  description:
    'Abrí tu tienda en un par de minutos: elegís el nombre, cargás tu WhatsApp y empezás a mostrar tus productos. 7 días gratis.',
  path: '/registro',
})

export default async function RegistroPage({ searchParams }: Props) {
  const { ref } = await searchParams
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    const shops = await fetchUserShops(supabase)
    if (shops.length > 0) redirect('/dashboard')
    if (await isPlatformAdmin()) redirect('/admin')

    const initial = pendingShopFromMetadata(user.user_metadata as Record<string, unknown>)
    return (
      <div className="relative min-h-screen mendoshop-page-bg">
        <MendoshopPageBackground />
        <div className="relative z-10">
          <SiteHeader />
        </div>
        <main className="relative z-10 px-4 py-12">
          <CompleteRegistrationForm
            referralSlug={ref}
            initial={initial}
            autoCreateFromSignup={isPendingShopComplete(initial)}
          />
        </main>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen mendoshop-page-bg">
      <MendoshopPageBackground />
      <div className="relative z-10">
        <SiteHeader />
      </div>
      <main className="relative z-10 px-4 py-12">
        <RegisterForm referralSlug={ref} />
      </main>
    </div>
  )
}
