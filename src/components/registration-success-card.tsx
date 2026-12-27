import Link from 'next/link'
import { RegistrationCard, RegistrationHeader } from '@/components/registration-friendly-ui'
import { ONBOARDING_PATH } from '@/lib/onboarding'

export function RegistrationSuccessCard({
  shopName,
  shopSlug,
}: {
  shopName: string
  shopSlug: string
}) {
  return (
    <RegistrationCard>
      <RegistrationHeader
        title={`${shopName} ya está creada`}
        subtitle="Tenés 7 días de prueba gratis. Quedan dos pasos para empezar a vender."
      />
      <div className="registration-card-body">
        <ol className="space-y-3 text-sm">
          <li className="flex gap-3">
            <span className="step-progress__dot" aria-hidden>1</span>
            <span>
              <span className="block font-semibold text-zinc-100">Elegí el diseño</span>
              <span className="text-zinc-400">Colores y portada listos para tu rubro.</span>
            </span>
          </li>
          <li className="flex gap-3">
            <span className="step-progress__dot" aria-hidden>2</span>
            <span>
              <span className="block font-semibold text-zinc-100">Cargá tu primer producto</span>
              <span className="text-zinc-400">Con una foto, un nombre y el precio alcanza.</span>
            </span>
          </li>
        </ol>
        <Link href={ONBOARDING_PATH} className="btn-primary w-full">
          Elegir el diseño
        </Link>
        <p className="break-all text-center text-sm text-zinc-500">
          Tu link: <span className="font-medium text-zinc-300">/tienda/{shopSlug}</span>
        </p>
      </div>
    </RegistrationCard>
  )
}
