import type { Metadata } from 'next'
import { Bricolage_Grotesque, Geist, Geist_Mono, Instrument_Serif } from 'next/font/google'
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
        <Script
          id="mendoshop-color-mode"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (() => {
                const storageKey = 'mendoshop-color-mode'
                try {
                  document.documentElement.dataset.theme = localStorage.getItem(storageKey) === 'dark' ? 'dark' : 'light'
                } catch {
                  document.documentElement.dataset.theme = 'light'
                }

                document.addEventListener('click', (event) => {
                  const target = event.target
                  if (!(target instanceof Element) || !target.closest('.theme-toggle')) return

                  const nextTheme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'
                  document.documentElement.dataset.theme = nextTheme
                  try {
                    localStorage.setItem(storageKey, nextTheme)
                  } catch {}
                })
              })()
            `,
          }}
        />
        <a href="#contenido" className="skip-link">Saltar al contenido</a>
        <SiteSidebar {...sessionNav} />
        <div id="contenido" tabIndex={-1} className="outline-none">
          <AppProviders>{children}</AppProviders>
        </div>
      </body>
    </html>
  )
}
