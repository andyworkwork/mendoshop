import Link from 'next/link'

type MendoshopLogoProps = {
  size?: number
  className?: string
}

/**
 * Carrito cuya canasta es el toldo de la portada. Mismo dibujo que public/mendoshop-logo.svg.
 * Los colores salen de --logo-tile y --logo-mark para contrastar con cada fondo.
 */
export function MendoshopLogo({ size = 44, className = '' }: MendoshopLogoProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      role="img"
      aria-label="Mendoshop"
      className={`mendoshop-logo shrink-0 ${className}`}
    >
      <rect width="48" height="48" rx="11" className="mendoshop-logo__tile" />
      <g transform="translate(0.7 -0.7)" className="mendoshop-logo__mark">
        <path
          d="M6.5 11h3.6a2 2 0 0 1 1.95 1.55L15.6 29.2A2.3 2.3 0 0 0 17.85 31H36.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M13.4 13.2H40.4a1.2 1.2 0 0 1 1.17 1.46L39.6 23.2a4 4 0 0 1-7.75.5 4 4 0 0 1-7.7 0 4 4 0 0 1-7.7-.3H14.2z"
          fill="currentColor"
        />
        <circle cx="19.5" cy="37" r="2.9" fill="currentColor" />
        <circle cx="33.5" cy="37" r="2.9" fill="currentColor" />
      </g>
    </svg>
  )
}

/** Nombre de la marca en dos tonos; hereda tamaño y color de donde se use. */
export function MendoshopWordmark() {
  return (
    <span className="mendoshop-wordmark">
      <span className="text-brand">Mendo</span>shop
    </span>
  )
}

export function MendoshopLogoLink({ size = 44, className = '' }: MendoshopLogoProps) {
  return (
    <Link
      href="/"
      className={`inline-flex shrink-0 rounded-[0.625rem] transition hover:opacity-90 ${className}`}
      aria-label="Mendoshop — inicio"
    >
      <MendoshopLogo size={size} />
    </Link>
  )
}
