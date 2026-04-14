import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ServiceForm } from '@/components/admin/ServiceForm'
import { getServiceById } from '@/lib/actions/services'
import { notFound } from 'next/navigation'

// Forzar renderizado dinámico - evita SSG y errores de DB durante build
export const dynamic = 'force-dynamic'
export const revalidate = 0

interface PageProps {
  params: { id: string }
}

export default async function EditarServicioPage({ params }: PageProps) {
  const service = await getServiceById(parseInt(params.id, 10))

  if (!service) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link href="/admin/servicios">
          <Button variant="ghost" size="sm">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Volver
          </Button>
        </Link>
        <div>
          <h1 className="font-display text-3xl text-dark">Editar servicio</h1>
          <p className="text-gray-600 mt-1">Modifica los datos del servicio</p>
        </div>
      </div>

      <ServiceForm service={service} />
    </div>
  )
}
