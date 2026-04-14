import Link from 'next/link'
import { getAllServices } from '@/lib/actions/services'
import { Button } from '@/components/ui/Button'
import { ServicesTable } from '@/components/admin/ServicesTable'
import { Plus } from 'lucide-react'

// Forzar renderizado dinámico - evita SSG y errores de DB durante build
export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function ServiciosPage() {
  const services = await getAllServices()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl text-dark">Servicios</h1>
          <p className="text-gray-600 mt-1">Gestiona los servicios disponibles</p>
        </div>
        <Link href="/admin/servicios/nuevo">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Nuevo servicio
          </Button>
        </Link>
      </div>

      <ServicesTable services={services} />
    </div>
  )
}
