'use client'

import { useState } from 'react'
import { Appointment, Service, Customer } from '@/db/schema'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatDateTime, formatPrice } from '@/lib/utils'
import { Phone, MessageCircle, CheckCircle, XCircle, Wallet, Check, CalendarX, UserX, Trash2 } from 'lucide-react'
import {
  confirmAppointment,
  cancelAppointment,
  completeAppointment,
  markNoShow,
  toggleDepositStatus,
  markWhatsAppSent,
} from '@/lib/actions/appointment-transitions'
import { generateWhatsAppLink, getWhatsAppNumber } from '@/lib/whatsapp'
import { statusConfig, statusColors, isValidTransition } from '@/lib/transitions'
import { AppointmentStatus as AppointmentStatusType } from '@/lib/validations/appointment'

interface AppointmentsListProps {
  appointments: { appointment: Appointment; service: Service | null; customer: Customer | null }[]
  showActions?: boolean
  onRefresh?: () => void
}

export function AppointmentsList({ appointments, showActions, onRefresh }: AppointmentsListProps) {
  const [loading, setLoading] = useState<number | null>(null)

  if (appointments.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No hay turnos para mostrar
      </div>
    )
  }

  const handleAction = async (appointmentId: number, action: () => Promise<any>) => {
    setLoading(appointmentId)
    try {
      await action()
      onRefresh?.()
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="space-y-4">
      {appointments.map(({ appointment, service, customer }) => {
        const status = appointment.status as AppointmentStatusType
        const config = statusConfig[status]
        const colors = statusColors[status]

        return (
          <div
            key={appointment.id}
            className="bg-white rounded-xl border border-gray-200 p-4 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center flex-wrap gap-2">
                  <h3 className="font-medium text-dark">{appointment.customerName}</h3>
                  <Badge variant={colors.badge}>
                    {config.label}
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
                      Seña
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
                {customer && (customer.visitCount ?? 0) > 1 && (
                  <p className="text-xs text-gray-400 mt-1">
                    Cliente recurrente ({customer.visitCount} visitas)
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <WhatsAppButton
                  appointment={appointment}
                  service={service}
                  onSent={() => handleAction(appointment.id, () => markWhatsAppSent(appointment.id))}
                  disabled={loading === appointment.id}
                />
              </div>
            </div>

            {showActions && (
              <AppointmentActions
                appointment={appointment}
                service={service}
                onAction={(action) => handleAction(appointment.id, action)}
                isLoading={loading === appointment.id}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

// Componente de acciones según estado
function AppointmentActions({
  appointment,
  service,
  onAction,
  isLoading,
}: {
  appointment: Appointment
  service: Service | null
  onAction: (action: () => Promise<any>) => void
  isLoading: boolean
}) {
  const status = appointment.status as AppointmentStatusType

  return (
    <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
      {/* Pendiente: Confirmar, Cancelar */}
      {status === 'pendiente' && (
        <>
          <Button
            size="sm"
            variant="outline"
            className="text-green-600 border-green-200 hover:bg-green-50"
            onClick={() => onAction(() => confirmAppointment(appointment.id))}
            disabled={isLoading}
          >
            <CheckCircle className="w-4 h-4 mr-1" />
            Confirmar
          </Button>
          <CancelButton appointment={appointment} onAction={onAction} disabled={isLoading} />
        </>
      )}

      {/* Confirmado: Completar, No asistió, Cancelar, Toggle Depósito */}
      {status === 'confirmado' && (
        <>
          <Button
            size="sm"
            variant="outline"
            className="text-primary border-primary/200 hover:bg-primary/5"
            onClick={() => onAction(() => completeAppointment(appointment.id))}
            disabled={isLoading}
          >
            <Check className="w-4 h-4 mr-1" />
            Completar
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-gray-600 border-gray-200 hover:bg-gray-50"
            onClick={() => onAction(() => markNoShow(appointment.id))}
            disabled={isLoading}
          >
            <UserX className="w-4 h-4 mr-1" />
            No asistió
          </Button>
          <CancelButton appointment={appointment} onAction={onAction} disabled={isLoading} />
          <Button
            size="sm"
            variant={appointment.depositPaid ? 'ghost' : 'outline'}
            className={appointment.depositPaid ? 'text-green-600' : 'text-primary border-primary/20'}
            onClick={() => onAction(() => toggleDepositStatus(appointment.id, !appointment.depositPaid))}
            disabled={isLoading}
          >
            <Wallet className="w-4 h-4 mr-1" />
            {appointment.depositPaid ? 'Seña pagada' : 'Marcar seña'}
          </Button>
        </>
      )}

      {/* Cancelado, Completado, No asistió: Solo eliminar */}
      {['cancelado', 'completado', 'no_asistio'].includes(status) && (
        <Button
          size="sm"
          variant="ghost"
          className="text-gray-400 hover:text-red-600"
          disabled={isLoading}
        >
          <Trash2 className="w-4 h-4 mr-1" />
          Eliminar
        </Button>
      )}
    </div>
  )
}

// Botón de cancelación con confirmación
function CancelButton({
  appointment,
  onAction,
  disabled,
}: {
  appointment: Appointment
  onAction: (action: () => Promise<any>) => void
  disabled: boolean
}) {
  const handleCancel = () => {
    const reason = window.prompt('Motivo de la cancelación:')
    if (reason === null) return // Canceló el prompt

    const formData = new FormData()
    formData.append('id', appointment.id.toString())
    formData.append('cancellationReason', reason || 'No especificado')

    onAction(() => cancelAppointment(formData))
  }

  return (
    <Button
      size="sm"
      variant="outline"
      className="text-red-600 border-red-200 hover:bg-red-50"
      onClick={handleCancel}
      disabled={disabled}
    >
      <CalendarX className="w-4 h-4 mr-1" />
      Cancelar
    </Button>
  )
}

// Botón de WhatsApp
function WhatsAppButton({
  appointment,
  service,
  onSent,
  disabled,
}: {
  appointment: Appointment
  service: Service | null
  onSent: () => void
  disabled: boolean
}) {
  const handleClick = () => {
    const whatsappNumber = getWhatsAppNumber()
    if (!whatsappNumber) return

    // Construir mensaje según estado
    let message = `Hola ${appointment.customerName}! 👋\n\n`
    
    switch (appointment.status) {
      case 'pendiente':
        message += `Recibimos tu solicitud de turno para ${service?.name || 'servicio'}.\nTe confirmaremos a la brevedad. 💕`
        break
      case 'confirmado':
        message += `Tu turno para ${service?.name || 'servicio'} está confirmado:\n📅 ${new Date(appointment.startAt).toLocaleDateString('es-AR')}\n⏰ ${new Date(appointment.startAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}\n\n¡Te esperamos! 💅`
        break
      default:
        message += `Hola! Consulta sobre tu turno. 💕`
    }

    window.open(`https://wa.me/${appointment.customerPhone}?text=${encodeURIComponent(message)}`, '_blank')
    onSent()
  }

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`p-2 rounded-lg transition-colors ${
        appointment.whatsappSent
          ? 'bg-green-100 text-green-700'
          : 'bg-green-50 text-green-600 hover:bg-green-100'
      }`}
      title={appointment.whatsappSent ? 'WhatsApp enviado' : 'Enviar WhatsApp'}
    >
      <Phone className="w-4 h-4" />
    </button>
  )
}
