import type { Metadata } from 'next'
import { Geist, Geist_Mono, Instrument_Serif, Oswald } from 'next/font/google'
import Script from 'next/script'
import { AppProviders } from './providers'
import { SiteSidebar } from '@/components/site-sidebar'
import { getSessionNavState } from '@/lib/session-nav'
import { SITE_METADATA } from '@/lib/seo'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

const capsNavFont = Oswald({
  subsets: ['latin'],
  variable: '--font-caps-nav',
  weight: ['500', '600'],
})

const productNameFont = Instrument_Serif({
  subsets: ['latin'],
  variable: '--font-instrument-serif',
  weight: '400',
})

export const metadata: Metadata = SITE_METADATA

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const sessionNav = await getSessionNavState()

  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} ${capsNavFont.variable} ${productNameFont.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full font-sans">
        <Script
          id="mendoshop-color-mode"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html:
              "try { document.documentElement.dataset.theme = localStorage.getItem('mendoshop-color-mode') === 'light' ? 'light' : 'dark' } catch {}",
          }}
        />
        <SiteSidebar {...sessionNav} />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  )
}
