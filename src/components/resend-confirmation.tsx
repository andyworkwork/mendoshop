'use client'

import { useEffect, useState } from 'react'
import { friendlyError } from '@/lib/friendly-error'
import { authConfirmUrl } from '@/lib/publicUrl'
import { createClient } from '@/lib/supabase/browser'

const COOLDOWN_SECONDS = 60

/** Reenvía el correo de confirmación, con espera para no chocar con el límite de envíos. */
export function ResendConfirmation({ email, initialWait = 0 }: { email: string; initialWait?: number }) {
  const [wait, setWait] = useState(initialWait)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (wait <= 0) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  async function resend() {
    setSending(true)
    setSent(false)
    setError(null)
    try {
      const { error: err } = await createClient().auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: authConfirmUrl('/registro/completar') },
      })
      if (err) throw err
      setSent(true)
      setWait(COOLDOWN_SECONDS)
    } catch (err) {
      setError(friendlyError(err, 'No pudimos reenviar el correo. Probá de nuevo en unos minutos.'))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        className="btn-neutral w-full"
        disabled={sending || wait > 0}
        onClick={() => void resend()}
      >
        {sending ? 'Enviando…' : wait > 0 ? `Reenviar correo en ${wait} s` : 'Reenviar correo'}
      </button>
      <p role="status" className="text-sm text-emerald-400">
        {sent ? 'Listo, te lo enviamos de nuevo.' : ''}
      </p>
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
