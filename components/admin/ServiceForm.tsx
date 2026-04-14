'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Service } from '@/db/schema'
import { createService, updateService } from '@/lib/actions/services'
import { Input } from '@/components/ui/Input'
import { TextArea } from '@/components/ui/TextArea'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Loader2 } from 'lucide-react'

interface ServiceFormProps {
  service?: Service
}

export function ServiceForm({ service }: ServiceFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    setError(null)

    const result = service
      ? await updateService(service.id, formData)
      : await createService(formData)

    if (result.error) {
      setError(result.error)
      setIsLoading(false)
    } else {
      router.push('/admin/servicios')
    }
  }

  return (
    <Card>
      <CardContent className="p-6">
        <form action={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Nombre del servicio"
              name="name"
              defaultValue={service?.name || ''}
              required
            />

            <select
              name="category"
              defaultValue={service?.category || 'unas'}
              className="input"
              required
            >
              <option value="unas">Uñas</option>
              <option value="pestanas">Pestañas</option>
              <option value="combos">Combos</option>
            </select>
          </div>

          <TextArea
            label="Descripción"
            name="description"
            defaultValue={service?.description || ''}
            rows={3}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Precio (ARS)"
              name="price"
              type="number"
              min="0"
              defaultValue={service ? (service.price / 100).toString() : ''}
              required
            />

            <Input
              label="Duración (minutos)"
              name="duration"
              type="number"
              min="15"
              step="15"
              defaultValue={service?.duration.toString() || '60'}
              required
            />
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={service?.isActive ?? true}
              className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <label className="text-sm text-gray-700">Servicio activo</label>
          </div>

          <div className="flex justify-end space-x-4">
            <Link href="/admin/servicios">
              <Button type="button" variant="ghost">
                Cancelar
              </Button>
            </Link>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                service ? 'Guardar cambios' : 'Crear servicio'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

import Link from 'next/link'
