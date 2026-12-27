import type { Metadata } from 'next'
import { Bricolage_Grotesque, Geist, Geist_Mono, Instrument_Serif } from 'next/font/google'
import { AppProviders } from './providers'
import { SiteSidebar } from '@/components/site-sidebar'
import { getSessionNavState } from '@/lib/session-nav'
import { COLOR_MODE_SCRIPT } from '@/lib/color-mode'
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

const displayFont = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display-face',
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
      className={`${geistSans.variable} ${geistMono.variable} ${displayFont.variable} ${productNameFont.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full font-sans">
        <script dangerouslySetInnerHTML={{ __html: COLOR_MODE_SCRIPT }} />
        <a href="#contenido" className="skip-link">Saltar al contenido</a>
        <SiteSidebar {...sessionNav} />
        <div id="contenido" tabIndex={-1} className="outline-none">
          <AppProviders>{children}</AppProviders>
        </div>
      </body>
    </html>
  )
}
