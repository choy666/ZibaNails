import { BusinessConfigForm } from '@/components/admin/BusinessConfigForm'
import { getBusinessConfig } from '@/lib/actions/config'

// Forzar renderizado dinámico - evita SSG y errores de DB durante build
export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function ConfiguracionPage() {
  const config = await getBusinessConfig()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-dark">Configuración</h1>
        <p className="text-gray-600 mt-1">Configura los datos de tu negocio</p>
      </div>

      <BusinessConfigForm config={config} />
    </div>
  )
}
