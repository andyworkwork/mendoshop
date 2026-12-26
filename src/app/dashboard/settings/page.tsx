import { ShopSettingsForm } from '@/components/shop-settings-form'
import { requireDashboardShop } from '@/lib/dashboard'

export default async function DashboardSettingsPage() {
  const shop = await requireDashboardShop()
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Pedidos y contacto</h1>
        <p className="mt-1 text-sm text-zinc-400">Revisá los datos que ven tus clientes y el WhatsApp que recibe los pedidos.</p>
      </div>
      <ShopSettingsForm shop={shop} />
    </div>
  )
}
