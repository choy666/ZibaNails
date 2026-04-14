'use client'

import Link from 'next/link'
import { Appointment, Service } from '@/db/schema'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatDateTime, formatPrice } from '@/lib/utils'
import { Phone, MessageCircle, CheckCircle, XCircle, Wallet } from 'lucide-react'
import { updateAppointment } from '@/lib/actions/appointments'
import { generateWhatsAppLink, whatsappMessages, getWhatsAppNumber } from '@/lib/whatsapp'

interface AppointmentsListProps {
  appointments: { appointment: Appointment; service: Service | null }[]
  showActions?: boolean
}

const statusColors = {
  pendiente: 'warning',
  aprobado: 'success',
  rechazado: 'danger',
} as const

const statusLabels = {
  pendiente: 'Pendiente',
  aprobado: 'Aprobado',
  rechazado: 'Rechazado',
}

export function AppointmentsList({ appointments, showActions }: AppointmentsListProps) {
  if (appointments.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No hay turnos para mostrar
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {appointments.map(({ appointment, service }) => (
        <div
          key={appointment.id}
          className="bg-white rounded-xl border border-gray-200 p-4 space-y-4"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-medium text-dark">{appointment.customerName}</h3>
                <Badge variant={statusColors[appointment.status as keyof typeof statusColors]}>
                  {statusLabels[appointment.status as keyof typeof statusLabels]}
                </Badge>
                {appointment.whatsappSent && (
                  <Badge variant="info">
                    <MessageCircle className="w-3 h-3 mr-1" />
                    WhatsApp
                  </Badge>
                )}
                {appointment.depositPaid && (
                  <Badge variant="success">
                    <Wallet className="w-3 h-3 mr-1" />
                    Seña pagada
                  </Badge>
                )}
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {service?.name || 'Servicio no disponible'} •{' '}
                {service ? formatPrice(service.price) : '-'}
              </p>
              <p className="text-sm text-primary font-medium mt-1">
                {formatDateTime(appointment.startAt)}
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <a
                href={`https://wa.me/${appointment.customerPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>

          {showActions && appointment.status === 'pendiente' && (
            <div className="flex space-x-2 pt-2 border-t border-gray-100">
              <ApproveButton appointment={appointment} service={service} />
              <RejectButton appointment={appointment} />
            </div>
          )}

          {showActions && appointment.status === 'aprobado' && (
            <div className="flex space-x-2 pt-2 border-t border-gray-100">
              <ToggleDepositButton
                appointment={appointment}
                depositPaid={appointment.depositPaid ?? false}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function ApproveButton({
  appointment,
  service,
}: {
  appointment: Appointment
  service: Service | null
}) {
  const handleApprove = async () => {
    const formData = new FormData()
    formData.append('id', appointment.id.toString())
    formData.append('status', 'aprobado')
    formData.append('whatsappSent', 'true')

    await updateAppointment(formData)

    // Abrir WhatsApp con mensaje de confirmación
    const whatsappNumber = getWhatsAppNumber()
    if (whatsappNumber && service) {
      const message = whatsappMessages.approvedAppointment(
        service.name,
        new Date(appointment.startAt).toLocaleDateString('es-AR'),
        new Date(appointment.startAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
      )
      window.open(generateWhatsAppLink(whatsappNumber, message), '_blank')
    }
  }

  return (
    <form action={handleApprove}>
      <Button type="submit" size="sm" variant="outline" className="text-green-600 border-green-200 hover:bg-green-50">
        <CheckCircle className="w-4 h-4 mr-1" />
        Aprobar
      </Button>
    </form>
  )
}

function RejectButton({ appointment }: { appointment: Appointment }) {
  const handleReject = async () => {
    const formData = new FormData()
    formData.append('id', appointment.id.toString())
    formData.append('status', 'rechazado')
    formData.append('whatsappSent', 'true')

    await updateAppointment(formData)
  }

  return (
    <form action={handleReject}>
      <Button type="submit" size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">
        <XCircle className="w-4 h-4 mr-1" />
        Rechazar
      </Button>
    </form>
  )
}

function ToggleDepositButton({
  appointment,
  depositPaid,
}: {
  appointment: Appointment
  depositPaid: boolean
}) {
  const handleToggle = async () => {
    const formData = new FormData()
    formData.append('id', appointment.id.toString())
    formData.append('status', appointment.status ?? 'pendiente')
    formData.append('depositPaid', (!depositPaid).toString())

    await updateAppointment(formData)
  }

  return (
    <form action={handleToggle}>
      <Button
        type="submit"
        size="sm"
        variant={depositPaid ? 'ghost' : 'outline'}
        className={depositPaid ? 'text-green-600' : 'text-primary border-primary/20'}
      >
        <Wallet className="w-4 h-4 mr-1" />
        {depositPaid ? 'Seña pagada' : 'Marcar seña pagada'}
      </Button>
    </form>
  )
}
