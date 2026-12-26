'use client'

import { ErrorScreen } from '@/components/error-screen'
import './globals.css'

export default function GlobalError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  unstable_retry: () => void
}) {
  return (
    <html lang="es">
      <body>
        <title>Error | Mendoshop</title>
        <ErrorScreen error={error} retry={unstable_retry} homeHref="/" homeLabel="Ir al inicio" />
      </body>
    </html>
  )
}
