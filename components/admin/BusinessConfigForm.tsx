'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { BusinessConfig } from '@/db/schema'
import { updateBusinessConfig } from '@/lib/actions/config'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Loader2, CheckCircle } from 'lucide-react'

interface BusinessConfigFormProps {
  config: BusinessConfig | null
}

const defaultWorkSchedule = {
  lunes: { open: '09:00', close: '18:00', enabled: true },
  martes: { open: '09:00', close: '18:00', enabled: true },
  miercoles: { open: '09:00', close: '18:00', enabled: true },
  jueves: { open: '09:00', close: '18:00', enabled: true },
  viernes: { open: '09:00', close: '18:00', enabled: true },
  sabado: { open: '09:00', close: '14:00', enabled: true },
  domingo: { open: '09:00', close: '18:00', enabled: false },
}

export function BusinessConfigForm({ config }: BusinessConfigFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const workSchedule = config?.workSchedule || defaultWorkSchedule

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    setSuccess(false)

    // Construir workSchedule desde los campos del formulario
    const days = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo']
    const schedule: Record<string, { open: string; close: string; enabled: boolean }> = {}

    days.forEach((day) => {
      schedule[day] = {
        open: formData.get(`${day}_open`) as string,
        close: formData.get(`${day}_close`) as string,
        enabled: formData.get(`${day}_enabled`) === 'on',
      }
    })

    formData.append('workSchedule', JSON.stringify(schedule))

    const result = await updateBusinessConfig(formData)

    if (result.success) {
      setSuccess(true)
      router.refresh()
    }

    setIsLoading(false)
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center space-x-2 text-green-600">
          <CheckCircle className="w-5 h-5" />
          <span>Configuración guardada correctamente</span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Información general</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Nombre del negocio"
            name="name"
            defaultValue={config?.name || 'Ziba Nails'}
            required
          />

          <Input
            label="Dirección"
            name="address"
            defaultValue={config?.address || ''}
          />

          <Input
            label="Teléfono / WhatsApp"
            name="phone"
            defaultValue={config?.phone || ''}
            placeholder="Ej: 5491123456789"
            required
          />

          <Input
            label="Instagram (sin @)"
            name="instagram"
            defaultValue={config?.instagram || ''}
            placeholder="ziba.nails"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Horarios de atención</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(workSchedule).map(([day, schedule]: [string, any]) => (
              <div key={day} className="flex items-center space-x-4">
                <input
                  type="checkbox"
                  name={`${day}_enabled`}
                  defaultChecked={schedule.enabled}
                  className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="w-24 capitalize">{day}</span>
                <input
                  type="time"
                  name={`${day}_open`}
                  defaultValue={schedule.open}
                  className="px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                />
                <span className="text-gray-400">a</span>
                <input
                  type="time"
                  name={`${day}_close`}
                  defaultValue={schedule.close}
                  className="px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Configuración de turnos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Duración de slots (minutos)"
            name="slotDuration"
            type="number"
            defaultValue={config?.slotDuration || 60}
            required
          />

          <Input
            label="Porcentaje de seña (%)"
            name="depositPercent"
            type="number"
            min="0"
            max="100"
            defaultValue={config?.depositPercent || 50}
            required
          />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Guardando...
            </>
          ) : (
            'Guardar configuración'
          )}
        </Button>
      </div>
    </form>
  )
}
