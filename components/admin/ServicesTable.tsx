'use client'

import Link from 'next/link'
import { Service } from '@/db/schema'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatPrice } from '@/lib/utils'
import { Pencil, Trash2, Clock } from 'lucide-react'
import { deleteService } from '@/lib/actions/services'

interface ServicesTableProps {
  services: Service[]
}

const categoryLabels: Record<string, string> = {
  unas: 'Uñas',
  pestanas: 'Pestañas',
  combos: 'Combos',
}

export function ServicesTable({ services }: ServicesTableProps) {
  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás segura de que quieres eliminar este servicio?')) {
      return
    }
    await deleteService(id)
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">
              Servicio
            </th>
            <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">
              Categoría
            </th>
            <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">
              Precio
            </th>
            <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">
              Duración
            </th>
            <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">
              Estado
            </th>
            <th className="px-6 py-4 text-right text-sm font-medium text-gray-500">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {services.map((service) => (
            <tr key={service.id} className="hover:bg-gray-50">
              <td className="px-6 py-4">
                <div>
                  <p className="font-medium text-dark">{service.name}</p>
                  {service.description && (
                    <p className="text-sm text-gray-500">{service.description}</p>
                  )}
                </div>
              </td>
              <td className="px-6 py-4">
                <span className="text-sm text-gray-600">
                  {categoryLabels[service.category] || service.category}
                </span>
              </td>
              <td className="px-6 py-4">
                <span className="font-medium text-primary">
                  {formatPrice(service.price)}
                </span>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center space-x-1 text-sm text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span>{service.duration} min</span>
                </div>
              </td>
              <td className="px-6 py-4">
                <Badge variant={service.isActive ? 'success' : 'default'}>
                  {service.isActive ? 'Activo' : 'Inactivo'}
                </Badge>
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end space-x-2">
                  <Link href={`/admin/servicios/${service.id}/editar`}>
                    <Button variant="ghost" size="sm">
                      <Pencil className="w-4 h-4" />
                    </Button>
                  </Link>
                  <form action={() => handleDelete(service.id)}>
                    <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
