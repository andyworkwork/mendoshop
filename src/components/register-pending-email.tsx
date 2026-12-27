'use client'

import {
  RegistrationCard,
  RegistrationFooterLink,
  RegistrationHeader,
} from '@/components/registration-friendly-ui'
import { ResendConfirmation } from '@/components/resend-confirmation'

export function RegisterPendingEmail({
  email,
  onChangeEmail,
}: {
  email: string
  onChangeEmail: () => void
}) {
  return (
    <RegistrationCard>
      <RegistrationHeader title="Revisá tu correo" subtitle="Falta un solo paso para crear tu tienda." />
      <div className="registration-card-body">
        <div className="space-y-3 text-sm text-zinc-300">
          <p>
            Te enviamos un enlace a <span className="break-all font-semibold text-zinc-100">{email}</span>.
            Abrilo y tu tienda se crea sola con los datos que ya cargaste.
          </p>
          <p className="text-zinc-400">
            Puede tardar unos minutos. Si no aparece, fijate en spam o promociones. Si ya tenías una
            cuenta con ese correo, entrá directamente.
          </p>
        </div>
        <div className="space-y-3">
          <ResendConfirmation key={email} email={email} initialWait={60} />
          <button
            type="button"
            className="min-h-11 w-full text-sm font-semibold text-brand hover:underline"
            onClick={onChangeEmail}
          >
            Me equivoqué de correo
          </button>
        </div>
      </div>
      <RegistrationFooterLink
        text="¿Ya confirmaste?"
        linkText="Ingresar acá"
        href="/login?next=/registro/completar"
      />
    </RegistrationCard>
  )
}
