// Máquina de estados para turnos - Define transiciones válidas y configuración por estado

import { AppointmentStatus, terminalStatuses, activeStatuses } from '@/lib/validations/appointment'
import { format } from 'date-fns'

// Configuración de cada estado
export interface StatusConfig {
  color: 'warning' | 'success' | 'danger' | 'primary' | 'secondary' | 'info'
  label: string
  description: string
  allowedTransitions: AppointmentStatus[]
  actions: string[]
  requiresReason?: boolean
  timestampField?: 'confirmedAt' | 'cancelledAt' | 'completedAt'
}

// Configuración completa de estados
export const statusConfig: Record<AppointmentStatus, StatusConfig> = {
  pendiente: {
    color: 'warning',
    label: 'Pendiente',
    description: 'Turno solicitado, esperando confirmación',
    allowedTransitions: ['confirmado', 'cancelado'],
    actions: ['confirmar', 'cancelar', 'enviar_whatsapp'],
    timestampField: 'confirmedAt',
  },
  confirmado: {
    color: 'success',
    label: 'Confirmado',
    description: 'Turno confirmado, cliente notificado',
    allowedTransitions: ['completado', 'no_asistio', 'cancelado'],
    actions: ['completar', 'marcar_no_asistio', 'cancelar', 'toggle_deposito', 'enviar_whatsapp'],
    timestampField: 'confirmedAt',
  },
  cancelado: {
    color: 'danger',
    label: 'Cancelado',
    description: 'Turno cancelado',
    allowedTransitions: [],
    actions: ['eliminar'],
    requiresReason: true,
    timestampField: 'cancelledAt',
  },
  completado: {
    color: 'primary',
    label: 'Completado',
    description: 'Turno realizado exitosamente',
    allowedTransitions: [],
    actions: ['eliminar'],
    timestampField: 'completedAt',
  },
  no_asistio: {
    color: 'secondary',
    label: 'No asistió',
    description: 'Cliente no se presentó',
    allowedTransitions: [],
    actions: ['eliminar'],
    timestampField: 'completedAt',
  },
}

// Colores para UI (Tailwind classes)
// badge: 'default' | 'success' | 'warning' | 'danger' | 'info'
export const statusColors: Record<AppointmentStatus, {
  bg: string
  text: string
  border: string
  badge: 'default' | 'success' | 'warning' | 'danger' | 'info'
}> = {
  pendiente: {
    bg: 'bg-yellow-50',
    text: 'text-yellow-700',
    border: 'border-yellow-200',
    badge: 'warning',
  },
  confirmado: {
    bg: 'bg-green-50',
    text: 'text-green-700',
    border: 'border-green-200',
    badge: 'success',
  },
  cancelado: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
    badge: 'danger',
  },
  completado: {
    bg: 'bg-pink-50',
    text: 'text-pink-700',
    border: 'border-pink-200',
    badge: 'info', // pink usa info (primary color)
  },
  no_asistio: {
    bg: 'bg-gray-50',
    text: 'text-gray-700',
    border: 'border-gray-200',
    badge: 'default',
  },
}

// Verificar si una transición es válida
export function isValidTransition(
  from: AppointmentStatus,
  to: AppointmentStatus
): boolean {
  if (from === to) return true // Permitir "transición" al mismo estado
  return statusConfig[from].allowedTransitions.includes(to)
}

// Obtener la siguiente acción recomendada
export function getRecommendedAction(status: AppointmentStatus): string | null {
  const actions = statusConfig[status].actions
  return actions[0] || null
}

// Verificar si un estado es terminal (no permite cambios)
export function isTerminalStatus(status: AppointmentStatus): boolean {
  return terminalStatuses.includes(status)
}

// Verificar si un estado ocupa tiempo en calendario
export function isActiveStatus(status: AppointmentStatus): boolean {
  return activeStatuses.includes(status)
}

// Obtener mensaje de WhatsApp según transición
export function getWhatsAppMessageForTransition(
  from: AppointmentStatus,
  to: AppointmentStatus,
  data: {
    customerName: string
    serviceName: string
    date: Date
    time: string
    depositPercent?: number
    reason?: string
  }
): string {
  const { customerName, serviceName, date, time, depositPercent = 50, reason } = data
  const dateStr = format(date, 'EEEE d MMMM', { locale: { code: 'es' } as any })

  switch (to) {
    case 'confirmado':
      return `¡Hola ${customerName}! ✨\n\nTu turno para *${serviceName}* fue confirmado:\n📅 ${dateStr}\n⏰ ${time}\n\nPor favor realiza la seña del ${depositPercent}% para asegurar tu lugar.\n\n¡Gracias por elegirnos! 💅`

    case 'cancelado':
      const reasonText = reason ? `\nMotivo: ${reason}` : ''
      return `Hola ${customerName},\n\nLamentablemente debemos cancelar tu turno para *${serviceName}* del ${dateStr} a las ${time}.${reasonText}\n\n¿Te gustaría reagendar? Contáctanos para encontrar otra fecha. 💕`

    case 'completado':
      return `¡Gracias ${customerName} por visitarnos! 💕\n\nEsperamos que hayas disfrutado tu ${serviceName}.\n\n¿Nos dejas una reseña? Tu opinión nos ayuda mucho.\n\n¡Te esperamos pronto! ✨`

    case 'no_asistio':
      return `Hola ${customerName},\n\nNotamos que no pudiste asistir a tu turno de ${serviceName} programado para ${dateStr} a las ${time}.\n\n¿Todo está bien? Si deseas reagendar, contáctanos. 💅`

    default:
      return ''
  }
}

// Obtener campo de timestamp a actualizar
export function getTimestampField(status: AppointmentStatus): keyof typeof import('@/db/schema').appointments | null {
  const config = statusConfig[status]
  if (!config.timestampField) return null

  const fieldMap: Record<string, keyof typeof import('@/db/schema').appointments> = {
    confirmedAt: 'confirmedAt',
    cancelledAt: 'cancelledAt',
    completedAt: 'completedAt',
  }

  return fieldMap[config.timestampField] || null
}

// Obtener estados disponibles para filtro
export const statusOptions: { value: AppointmentStatus; label: string }[] = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'confirmado', label: 'Confirmado' },
  { value: 'cancelado', label: 'Cancelado' },
  { value: 'completado', label: 'Completado' },
  { value: 'no_asistio', label: 'No asistió' },
]

// Estados agrupados para filtros rápidos
export const statusGroups = {
  activos: ['pendiente', 'confirmado'] as AppointmentStatus[],
  finalizados: ['completado', 'no_asistio'] as AppointmentStatus[],
  cancelados: ['cancelado'] as AppointmentStatus[],
  todos: ['pendiente', 'confirmado', 'cancelado', 'completado', 'no_asistio'] as AppointmentStatus[],
}
