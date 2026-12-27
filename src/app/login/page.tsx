import { pageMetadata } from '@/lib/seo'
import { LoginForm } from '@/components/auth-forms'
import { MendoshopPageBackground } from '@/components/mendoshop-page-background'
import { SiteHeader } from '@/components/site-header'

type Props = { searchParams: Promise<{ next?: string; error?: string }> }

export const metadata = pageMetadata({
  title: 'Entrar | Mendoshop',
  description:
    'Entrá al panel de tu tienda Mendoshop para cargar productos y cambiar el diseño.',
  path: '/login',
})

export default async function LoginPage({ searchParams }: Props) {
  const { next, error } = await searchParams
  const redirectTo = next?.startsWith('/') ? next : '/dashboard'

  return (
    <div className="relative min-h-screen mendoshop-page-bg">
      <MendoshopPageBackground />
      <div className="relative z-10">
        <SiteHeader />
      </div>
      <main className="relative z-10 px-4 py-12">
        <LoginForm redirectTo={redirectTo} initialError={error} />
      </main>
    </div>
  )
}
