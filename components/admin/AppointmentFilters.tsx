'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export function AppointmentFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleFilter = (formData: FormData) => {
    const params = new URLSearchParams()
    
    const status = formData.get('status') as string
    const from = formData.get('from') as string
    const to = formData.get('to') as string

    if (status) params.set('status', status)
    if (from) params.set('from', from)
    if (to) params.set('to', to)

    router.push(`/admin/turnos?${params.toString()}`)
  }

  return (
    <form action={handleFilter} className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Estado
          </label>
          <select
            name="status"
            defaultValue={searchParams.get('status') || ''}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
          >
            <option value="">Todos</option>
            <option value="pendiente">Pendiente</option>
            <option value="confirmado">Confirmado</option>
            <option value="completado">Completado</option>
            <option value="no_asistio">No asistió</option>
            <option value="cancelado">Cancelado</option>
          </select>
        </div>

        <Input
          label="Desde"
          name="from"
          type="date"
          defaultValue={searchParams.get('from') || ''}
        />

        <Input
          label="Hasta"
          name="to"
          type="date"
          defaultValue={searchParams.get('to') || ''}
        />

        <div className="flex space-x-2">
          <Button type="submit">Filtrar</Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.push('/admin/turnos')}
          >
            Limpiar
          </Button>
        </div>
      </div>
    </form>
  )
}
