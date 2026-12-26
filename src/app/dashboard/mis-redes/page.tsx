import { MisRedesPanel } from '@/components/mis-redes-panel'
import { requireDashboardShop } from '@/lib/dashboard'

export default async function DashboardMisRedesPage() {
  const shop = await requireDashboardShop()
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Compartir mi tienda</h1>
      <p className="text-sm text-zinc-400">
        Copiá el link o descargá el QR. También podés agregar tus redes para que tus clientes te encuentren.
      </p>
      <MisRedesPanel shop={shop} />
    </div>
  )
}
