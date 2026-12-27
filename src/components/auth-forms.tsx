'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/browser'
import { friendlyError } from '@/lib/friendly-error'
import { signInWithShopSlug } from '@/app/actions/auth'
import { ResendConfirmation } from '@/components/resend-confirmation'
import Link from 'next/link'

export function LoginForm({
  redirectTo = '/dashboard',
  initialError,
}: {
  redirectTo?: string
  initialError?: string
}) {
  const router = useRouter()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(initialError ?? null)
  const [loading, setLoading] = useState(false)
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setUnconfirmedEmail(null)
    try {
      const value = identifier.trim().toLowerCase()
      if (value.includes('@')) {
        const { error: err } = await createClient().auth.signInWithPassword({ email: value, password })
        if (err) {
          if (err.code === 'email_not_confirmed') setUnconfirmedEmail(value)
          throw err
        }
      } else {
        const res = await signInWithShopSlug(value, password)
        if ('code' in res) throw res
      }
    } catch (err) {
      setError(friendlyError(err, 'No pudimos iniciar sesión. Probá de nuevo.'))
      return
    } finally {
      setLoading(false)
    }
    router.push(redirectTo)
    router.refresh()
  }

  return (
    <form onSubmit={onSubmit} className="card mx-auto max-w-md space-y-5 sm:p-7">
      <h1 className="text-2xl font-semibold">Entrar a Mendoshop</h1>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {unconfirmedEmail && <ResendConfirmation key={unconfirmedEmail} email={unconfirmedEmail} />}
      <label className="block text-sm">
        Correo o usuario de tu tienda
        <input
          className="input mt-1"
          type="text"
          required
          autoComplete="username"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="tu@email.com o andy"
        />
      </label>
      <label className="block text-sm">
        Contraseña
        <input
          className="input mt-1"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      <p className="text-right text-sm">
        <Link href="/recuperar-contrasena" className="text-brand-accent hover:underline">
          ¿Olvidaste tu contraseña?
        </Link>
      </p>
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? 'Entrando…' : 'Entrar'}
      </button>
      <p className="text-center text-sm text-zinc-500">
        ¿No tenés cuenta?{' '}
        <Link href="/registro" className="text-brand-accent">
          Crear tienda
        </Link>
      </p>
    </form>
  )
}
