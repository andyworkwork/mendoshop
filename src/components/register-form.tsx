'use client'

import { SHOP_NAME_IS_EMAIL_MESSAGE, containsEmail } from '@/lib/sanitize'
import { useState } from 'react'
import { completeShopRegistration } from '@/app/actions/register'
import { RegisterPendingEmail } from '@/components/register-pending-email'
import {
  LockIcon,
  MailIcon,
  PersonIcon,
  RegistrationCard,
  RegistrationFooterLink,
  RegistrationHeader,
  RegistrationIconInput,
  RegistrationUrlField,
  StoreIcon,
} from '@/components/registration-friendly-ui'
import { RegistrationSuccessCard } from '@/components/registration-success-card'
import { RubroChips } from '@/components/rubro-chips'
import { ShopLinkPrefix } from '@/components/shop-link-prefix'
import { StepProgress } from '@/components/step-progress'
import { assertShopSlugAvailable, useShopSlugAvailability } from '@/hooks/use-shop-slug-availability'
import { slugify } from '@/lib/format'
import { friendlyError } from '@/lib/friendly-error'
import { pendingShopToUserMetadata } from '@/lib/pending-registration'
import { authConfirmUrl } from '@/lib/publicUrl'
import { SHOP_SLUG_TAKEN_MESSAGE } from '@/lib/shop-slug'
import { createClient } from '@/lib/supabase/browser'

const STEPS = ['Tu tienda', 'Contacto', 'Acceso'] as const

const HEADINGS = [
  { title: 'Creá tu tienda', subtitle: '7 días gratis, sin tarjeta. Se hace en un par de minutos.' },
  { title: '¿Cómo te contactan?', subtitle: 'Los pedidos de tus clientes llegan a este WhatsApp.' },
  { title: 'Creá tu acceso', subtitle: 'Con estos datos vas a entrar a administrar tu tienda.' },
] as const

/** Deja área + número: quita el +54, el 9 y el 0 aunque los peguen. */
function localWhatsApp(input: string): string {
  return input.replace(/\D/g, '').replace(/^(?:54|0|9)+/, '')
}

export function RegisterForm({ referralSlug }: { referralSlug?: string | null }) {
  const [step, setStep] = useState(0)
  const [shopName, setShopName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugEdited, setSlugEdited] = useState(false)
  const [editingLink, setEditingLink] = useState(false)
  const [rubro, setRubro] = useState('')
  const [ownerName, setOwnerName] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)
  const [createdShop, setCreatedShop] = useState<{ shopName: string; shopSlug: string } | null>(null)
  const { cleanSlug, slugTaken, slugChecking, slugCheckFailed, slugTakenMessage } =
    useShopSlugAvailability(slug)

  // Si el link sugerido no sirve, el campo aparece solo para poder corregirlo.
  const showLinkField =
    editingLink || slugTaken || (shopName.trim().length > 0 && cleanSlug.length < 3)

  function onShopNameChange(value: string) {
    setShopName(value)
    setError(null)
    if (!slugEdited) setSlug(slugify(value))
  }

  /** Al corregir un campo, el error anterior deja de aplicar. */
  function edit(setValue: (value: string) => void, value: string) {
    setError(null)
    setValue(value)
  }

  function stepError(): string | null {
    if (step === 0) {
      if (!shopName.trim()) return 'Ingresá el nombre de tu tienda.'
      if (containsEmail(shopName)) return SHOP_NAME_IS_EMAIL_MESSAGE
      if (cleanSlug.length < 3) return 'El link debe tener al menos 3 caracteres.'
      if (slugTaken) return slugTakenMessage
      return null
    }
    if (step === 1) {
      if (!ownerName.trim()) return 'Contanos tu nombre para seguir.'
      if (whatsapp.length !== 10) {
        return 'El WhatsApp tiene que tener 10 números: código de área y número, sin 0 ni 15.'
      }
      return null
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Ingresá un correo válido para crear tu cuenta.'
    }
    if (password.length < 6) return 'La contraseña debe tener al menos 6 caracteres.'
    return null
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (step === 0 && slugChecking) return
    const problem = stepError()
    setError(problem)
    if (problem) return
    if (step < STEPS.length - 1) {
      setStep(step + 1)
      return
    }
    setLoading(true)
    try {
      await createAccount()
    } catch (err) {
      setError(friendlyError(err, 'No pudimos crear tu cuenta. Probá de nuevo.'))
    } finally {
      setLoading(false)
    }
  }

  async function createAccount() {
    const slugError = await assertShopSlugAvailable(cleanSlug)
    if (slugError) {
      setError(slugError)
      if (slugError === SHOP_SLUG_TAKEN_MESSAGE) {
        setEditingLink(true)
        setStep(0)
      }
      return
    }

    const ref = referralSlug?.trim() ? slugify(referralSlug.trim()) : null
    const pending = {
      shopName: shopName.trim(),
      slug: cleanSlug,
      whatsapp: `549${whatsapp}`,
      rubro: rubro.trim(),
      referralSlug: ref && ref.length >= 3 ? ref : null,
    }
    const cleanEmail = email.trim().toLowerCase()

    const { data: authData, error: signErr } = await createClient().auth.signUp({
      email: cleanEmail,
      password,
      options: {
        emailRedirectTo: authConfirmUrl('/registro/completar'),
        data: { ...pendingShopToUserMetadata(pending), full_name: ownerName.trim() },
      },
    })
    if (signErr) {
      setError(
        signErr.message.toLowerCase().includes('already')
          ? 'Ese email ya tiene cuenta. Entrá o recuperá tu contraseña.'
          : friendlyError(signErr, 'No pudimos crear tu cuenta. Probá de nuevo.'),
      )
      return
    }
    if (!authData.session) {
      setPendingEmail(cleanEmail)
      return
    }

    let res: Awaited<ReturnType<typeof completeShopRegistration>>
    try {
      res = await completeShopRegistration(pending)
    } catch (err) {
      res = {
        error: friendlyError(
          err,
          'Tu cuenta ya está creada, pero no pudimos crear la tienda. Entrá con tu correo para terminar.',
        ),
      }
    }
    if ('error' in res) {
      setError(res.error)
      return
    }
    setCreatedShop({ shopName: res.shopName, shopSlug: res.shopSlug })
  }

  if (createdShop) {
    return <RegistrationSuccessCard shopName={createdShop.shopName} shopSlug={createdShop.shopSlug} />
  }
  if (pendingEmail) {
    return <RegisterPendingEmail email={pendingEmail} onChangeEmail={() => setPendingEmail(null)} />
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <RegistrationCard>
        <div className="px-5 pt-6 sm:px-7">
          <StepProgress steps={STEPS} current={step} label="Pasos para crear tu tienda" />
        </div>
        <RegistrationHeader title={HEADINGS[step].title} subtitle={HEADINGS[step].subtitle} />
        <div className="registration-card-body">
          {referralSlug?.trim() && step === 0 && (
            <p className="rounded-xl border border-brand/30 bg-brand/10 px-3 py-2 text-sm text-brand-accent">
              Te invitó una tienda de Mendoshop. ¡Bienvenido!
            </p>
          )}

          {step === 0 && (
            <>
              <div className="space-y-2">
                <RegistrationIconInput icon={<StoreIcon />} label="Nombre de tu tienda">
                  <input
                    autoFocus
                    className="input"
                    value={shopName}
                    onChange={(e) => onShopNameChange(e.target.value)}
                    placeholder="Ej. Lumina Accesorios"
                    autoComplete="organization"
                  />
                </RegistrationIconInput>
                {!showLinkField && cleanSlug.length >= 3 && (
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <p className="min-w-0 break-all text-zinc-400" aria-live="polite">
                      Tu link: <ShopLinkPrefix />
                      <span className="font-semibold text-zinc-100">{cleanSlug}</span>
                      {!slugChecking && !slugCheckFailed && (
                        <span className="text-emerald-400"> · disponible</span>
                      )}
                    </p>
                    <button
                      type="button"
                      className="min-h-11 shrink-0 px-1 font-semibold text-brand hover:underline"
                      onClick={() => setEditingLink(true)}
                    >
                      Cambiar
                    </button>
                  </div>
                )}
              </div>
              {showLinkField && (
                <RegistrationUrlField
                  slug={slug}
                  slugTaken={slugTaken}
                  slugChecking={slugChecking}
                  slugCheckFailed={slugCheckFailed}
                  cleanSlug={cleanSlug}
                  slugTakenMessage={slugTakenMessage}
                  disabled={loading}
                  onSlugChange={(value) => {
                    setSlug(slugify(value))
                    setSlugEdited(true)
                    setEditingLink(true)
                    setError(null)
                  }}
                />
              )}
              <RubroChips value={rubro} onChange={setRubro} fieldId="register-rubro" />
            </>
          )}

          {step === 1 && (
            <>
              <RegistrationIconInput icon={<PersonIcon />} label="Tu nombre">
                <input
                  autoFocus
                  className="input"
                  value={ownerName}
                  onChange={(e) => edit(setOwnerName, e.target.value)}
                  placeholder="Nombre y apellido"
                  autoComplete="name"
                />
              </RegistrationIconInput>
              <RegistrationIconInput
                icon={<span className="text-sm font-semibold">+54 9</span>}
                wideIcon
                label="WhatsApp de la tienda"
                hint="Código de área y número, sin 0 ni 15. Ejemplo: 2615000000."
              >
                <input
                  className="input"
                  type="tel"
                  inputMode="numeric"
                  placeholder="2615000000"
                  autoComplete="tel-national"
                  value={whatsapp}
                  onChange={(e) => edit(setWhatsapp, localWhatsApp(e.target.value))}
                />
              </RegistrationIconInput>
            </>
          )}

          {step === 2 && (
            <>
              <RegistrationIconInput icon={<MailIcon />} label="Tu email">
                <input
                  autoFocus
                  className="input"
                  type="email"
                  value={email}
                  onChange={(e) => edit(setEmail, e.target.value)}
                  placeholder="tu@email.com"
                  autoComplete="email"
                />
              </RegistrationIconInput>
              <div className="space-y-1">
                <RegistrationIconInput icon={<LockIcon />} label="Contraseña" hint="Mínimo 6 caracteres.">
                  <input
                    className="input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => edit(setPassword, e.target.value)}
                    autoComplete="new-password"
                  />
                </RegistrationIconInput>
                <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-zinc-400">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-[var(--brand-orange)]"
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.target.checked)}
                  />
                  Mostrar contraseña
                </label>
              </div>
            </>
          )}

          {error && !(step === 0 && slugTaken && error === slugTakenMessage) && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

          <div className="flex gap-3">
            {step > 0 && (
              <button
                type="button"
                className="btn-neutral"
                disabled={loading}
                onClick={() => {
                  setError(null)
                  setStep(step - 1)
                }}
              >
                Atrás
              </button>
            )}
            <button
              type="submit"
              disabled={loading || (step === 0 && (slugChecking || slugTaken))}
              className="btn-primary flex-1"
            >
              {loading ? 'Creando tu tienda…' : step < STEPS.length - 1 ? 'Continuar' : 'Crear mi tienda'}
            </button>
          </div>
        </div>
        <RegistrationFooterLink text="¿Ya tenés tu cuenta?" linkText="Ingresar acá" href="/login" />
      </RegistrationCard>
    </form>
  )
}
