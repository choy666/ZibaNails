import { AppointmentsList } from '@/components/admin/AppointmentsList'
import { AppointmentFilters } from '@/components/admin/AppointmentFilters'
import { getAppointments } from '@/lib/actions/appointments'

// Forzar renderizado dinámico - evita SSG y errores de DB durante build
export const dynamic = 'force-dynamic'
export const revalidate = 0

interface PageProps {
  searchParams: { [key: string]: string | undefined }
}

export default async function TurnosPage({ searchParams }: PageProps) {
  const status = searchParams.status
  const from = searchParams.from ? new Date(searchParams.from) : undefined
  const to = searchParams.to ? new Date(searchParams.to) : undefined

  const appointments = await getAppointments({
    status,
    from,
    to,
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl text-dark">Turnos</h1>
          <p className="text-gray-600 mt-1">Gestiona todos los turnos</p>
        </div>
      </div>

      <AppointmentFilters />

      <AppointmentsList appointments={appointments} showActions />
    </div>
  )
}
