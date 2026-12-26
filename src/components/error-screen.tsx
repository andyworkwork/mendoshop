'use client'

import { useEffect } from 'react'

export function ErrorScreen({
  error,
  retry,
  homeHref,
  homeLabel,
}: {
  error: Error & { digest?: string }
  retry: () => void
  homeHref: string
  homeLabel: string
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div role="alert" className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold">No pudimos cargar esta página</h1>
      <p className="text-zinc-400">
        Puede ser un problema momentáneo o de conexión. Lo que ya tenías guardado no se modificó.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" className="btn-primary" onClick={retry}>
          Probar de nuevo
        </button>
        {/* Enlace completo a propósito: recarga la app desde cero después de un error. */}
        <a href={homeHref} className="btn-neutral">
          {homeLabel}
        </a>
      </div>
      {error.digest && <p className="text-xs text-zinc-500">Código para soporte: {error.digest}</p>}
    </div>
  )
}
