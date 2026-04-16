import { DashboardStats } from '@/components/admin/DashboardStats'
import { AppointmentsList } from '@/components/admin/AppointmentsList'
import { getAppointments } from '@/lib/actions/appointments'
import { startOfDay, endOfDay, addDays, startOfWeek, endOfWeek } from 'date-fns'

// Forzar renderizado dinámico - evita SSG y errores de DB durante build
export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function DashboardPage() {
  const today = new Date()
  const todayStart = startOfDay(today)
  const todayEnd = endOfDay(today)
  const weekEnd = endOfDay(addDays(today, 7))

  // Obtener turnos por estado
  const [
    todayAppointments,
    weekAppointments,
    pendingAppointments,
    confirmedAppointments,
  ] = await Promise.all([
    getAppointments({ from: todayStart, to: todayEnd }),
    getAppointments({ from: todayStart, to: weekEnd }),
    getAppointments({ status: 'pendiente' }),
    getAppointments({ status: 'confirmado' }),
  ])

  // Calcular ingresos estimados de turnos confirmados de hoy
  const estimatedRevenue = todayAppointments
    .filter((a) => a.appointment.status === 'confirmado' && a.service)
    .reduce((sum, a) => sum + (a.service?.price || 0), 0)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-dark">Dashboard</h1>
        <p className="text-gray-600 mt-1">Resumen del día y próximos turnos</p>
      </div>

      <DashboardStats
        todayCount={todayAppointments.length}
        weekCount={weekAppointments.length}
        pendingCount={pendingAppointments.length}
        confirmedCount={confirmedAppointments.length}
        estimatedRevenue={estimatedRevenue}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="font-display text-xl text-dark mb-4">Turnos de hoy</h2>
          <AppointmentsList appointments={todayAppointments.slice(0, 5)} />
        </div>

        <div>
          <h2 className="font-display text-xl text-dark mb-4">Pendientes de confirmación</h2>
          <AppointmentsList appointments={pendingAppointments.slice(0, 5)} />
        </div>
      </div>
    </div>
  )
}
