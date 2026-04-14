import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ServiceForm } from '@/components/admin/ServiceForm'

export default function NuevoServicioPage() {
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
          <h1 className="font-display text-3xl text-dark">Nuevo servicio</h1>
          <p className="text-gray-600 mt-1">Crea un nuevo servicio para ofrecer</p>
        </div>
      </div>

      <ServiceForm />
    </div>
  )
}
