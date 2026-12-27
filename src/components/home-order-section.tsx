import Link from 'next/link'
import { formatMoneyArs } from '@/lib/format'
import { PLAN_PRICES_ARS } from '@/lib/plans'
import { lineBulletForWhatsApp } from '@/lib/whatsapp-cart-detail'

const ORDER = [
  { name: 'Remera básica', quantity: 2, price: 12500 },
  { name: 'Jean recto', quantity: 1, price: 31900 },
]

const POINTS = [
  {
    title: 'Un link para compartir',
    text: 'Ponelo en Instagram, TikTok o en tus estados. También tenés un QR para el local.',
  },
  {
    title: 'Tus colores y categorías',
    text: 'Elegís un diseño para tu rubro y ordenás los productos como quieras.',
  },
  {
    title: 'Probás antes de pagar',
    text: `Son 7 días gratis. Después, Básico cuesta ${formatMoneyArs(PLAN_PRICES_ARS.basic)} y Pro ${formatMoneyArs(PLAN_PRICES_ARS.pro)} por mes.`,
  },
]

export function HomeOrderSection() {
  const total = ORDER.reduce((sum, item) => sum + item.quantity * item.price, 0)

  return (
    <section className="home-order">
      <figure className="order-chat">
        <div className="order-chat__bubble">
          <p>
            Hola! Quiero comprar en <strong>Tu tienda</strong>:
          </p>
          <ul className="my-3 space-y-1">
            {ORDER.map((item) => (
              <li key={item.name}>{lineBulletForWhatsApp(item.name, item.price, item.quantity)}</li>
            ))}
          </ul>
          <p className="font-semibold tabular-nums">Total: {formatMoneyArs(total)}</p>
        </div>
        <figcaption className="mt-4 text-center text-sm text-zinc-400">Ejemplo de pedido</figcaption>
      </figure>

      <div>
        <h2 className="home-heading">El pedido te llega armado por WhatsApp</h2>
        <p className="mt-4 max-w-prose text-lg leading-relaxed text-zinc-400">
          Tu cliente elige en la tienda y vos recibís qué quiere, cuánto y el total. Sin idas y vueltas.
        </p>
        <dl className="mt-8 space-y-5">
          {POINTS.map((point) => (
            <div key={point.title}>
              <dt className="font-semibold">{point.title}</dt>
              <dd className="mt-0.5 max-w-prose text-zinc-400">{point.text}</dd>
            </div>
          ))}
        </dl>
        <Link href="/precios" className="home-hero-prices-link mt-6 -ml-2">
          Ver qué incluye cada plan
        </Link>
      </div>
    </section>
  )
}
