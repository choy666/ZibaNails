import { format, parseISO, isSameDay, addMinutes } from 'date-fns'
import { Appointment, BlockedSlot, Service } from '@/db/schema'
import { generateTimeSlots, isDateEnabled, getBusinessHoursForDate, WorkSchedule } from './business-hours'

export interface TimeSlot {
  time: string
  available: boolean
  reason?: string
}

export interface DayAvailability {
  date: Date
  hasAvailability: boolean
  slots: TimeSlot[]
}

/**
 * Verifica si un slot de tiempo está bloqueado
 */
function isSlotBlocked(
  slotTime: string,
  blockedSlots: BlockedSlot[]
): { blocked: boolean; reason?: string } {
  for (const blocked of blockedSlots) {
    // Si es día completo
    if (blocked.isFullDay || (!blocked.startTime && !blocked.endTime)) {
      return { blocked: true, reason: blocked.reason || 'Día no disponible' }
    }

    // Si es rango horario
    if (blocked.startTime && blocked.endTime) {
      if (slotTime >= blocked.startTime && slotTime < blocked.endTime) {
        return { blocked: true, reason: blocked.reason || 'Horario no disponible' }
      }
    }
  }

  return { blocked: false }
}

/**
 * Verifica si un slot tiene conflicto con turnos existentes
 */
function hasAppointmentConflict(
  slotTime: string,
  slotDuration: number,
  existingAppointments: Appointment[]
): boolean {
  const [hours, minutes] = slotTime.split(':').map(Number)
  const slotStart = hours * 60 + minutes
  const slotEnd = slotStart + slotDuration

  for (const appointment of existingAppointments) {
    const apptStart = new Date(appointment.startAt)
    const apptEnd = new Date(appointment.endAt)

    const apptStartMinutes = apptStart.getHours() * 60 + apptStart.getMinutes()
    const apptEndMinutes = apptEnd.getHours() * 60 + apptEnd.getMinutes()

    // Verificar solapamiento
    const overlap = slotStart < apptEndMinutes && slotEnd > apptStartMinutes

    if (overlap) {
      return true
    }
  }

  return false
}

/**
 * Calcula los slots disponibles para un día específico
 */
export function calculateAvailableSlots(
  date: Date,
  serviceDuration: number,
  workSchedule: WorkSchedule,
  existingAppointments: Appointment[],
  blockedSlots: BlockedSlot[],
  slotInterval: number = 30
): TimeSlot[] {
  // Verificar si el día está habilitado
  if (!isDateEnabled(workSchedule, date)) {
    return []
  }

  const businessHours = getBusinessHoursForDate(workSchedule, date)
  if (!businessHours) {
    return []
  }

  const allSlots = generateTimeSlots(
    businessHours.open,
    businessHours.close,
    slotInterval
  )

  return allSlots.map((time) => {
    // Verificar bloqueos
    const blockedCheck = isSlotBlocked(time, blockedSlots)
    if (blockedCheck.blocked) {
      return { time, available: false, reason: blockedCheck.reason }
    }

    // Verificar conflictos con turnos
    if (hasAppointmentConflict(time, serviceDuration, existingAppointments)) {
      return { time, available: false, reason: 'Horario ocupado' }
    }

    // Verificar que el servicio completo quepa en el horario de cierre
    const [hours, minutes] = time.split(':').map(Number)
    const slotStartMinutes = hours * 60 + minutes
    const slotEndMinutes = slotStartMinutes + serviceDuration
    const closeMinutes =
      parseInt(businessHours.close.split(':')[0]) * 60 +
      parseInt(businessHours.close.split(':')[1])

    if (slotEndMinutes > closeMinutes) {
      return { time, available: false, reason: 'No hay tiempo suficiente' }
    }

    return { time, available: true }
  })
}

/**
 * Obtiene los slots disponibles filtrados (solo los disponibles)
 */
export function getAvailableTimeSlots(
  date: Date,
  serviceDuration: number,
  workSchedule: WorkSchedule,
  existingAppointments: Appointment[],
  blockedSlots: BlockedSlot[]
): string[] {
  const slots = calculateAvailableSlots(
    date,
    serviceDuration,
    workSchedule,
    existingAppointments,
    blockedSlots
  )

  return slots.filter((s) => s.available).map((s) => s.time)
}

/**
 * Verifica si un día tiene algún slot disponible
 */
export function hasAvailableSlots(
  date: Date,
  workSchedule: WorkSchedule,
  existingAppointments: Appointment[],
  blockedSlots: BlockedSlot[]
): boolean {
  // Si está bloqueado el día completo
  const dayBlocked = blockedSlots.some(
    (b) =>
      isSameDay(new Date(b.date), date) &&
      (b.isFullDay || (!b.startTime && !b.endTime))
  )

  if (dayBlocked) return false

  // Verificar si el día está habilitado
  if (!isDateEnabled(workSchedule, date)) return false

  return true
}

/**
 * Verifica disponibilidad de un rango específico
 */
export function checkTimeRangeAvailability(
  startAt: Date,
  endAt: Date,
  workSchedule: WorkSchedule,
  existingAppointments: Appointment[],
  blockedSlots: BlockedSlot[]
): { available: boolean; reason?: string } {
  // Verificar horario de negocio
  if (!isDateEnabled(workSchedule, startAt)) {
    return { available: false, reason: 'El negocio no atiende este día' }
  }

  const businessHours = getBusinessHoursForDate(workSchedule, startAt)
  if (!businessHours) {
    return { available: false, reason: 'Horario no configurado' }
  }

  const startTime = format(startAt, 'HH:mm')
  const endTime = format(endAt, 'HH:mm')

  if (startTime < businessHours.open || endTime > businessHours.close) {
    return { available: false, reason: 'Fuera del horario de atención' }
  }

  // Verificar bloqueos
  const dateBlockedSlots = blockedSlots.filter((b) =>
    isSameDay(new Date(b.date), startAt)
  )

  for (const blocked of dateBlockedSlots) {
    if (blocked.isFullDay || (!blocked.startTime && !blocked.endTime)) {
      return { available: false, reason: blocked.reason || 'Día bloqueado' }
    }

    if (blocked.startTime && blocked.endTime) {
      const blockedStart = blocked.startTime
      const blockedEnd = blocked.endTime

      // Verificar solapamiento con bloqueo
      if (startTime < blockedEnd && endTime > blockedStart) {
        return {
          available: false,
          reason: blocked.reason || 'Horario bloqueado',
        }
      }
    }
  }

  // Verificar conflictos con turnos
  for (const appointment of existingAppointments) {
    const apptStart = new Date(appointment.startAt)
    const apptEnd = new Date(appointment.endAt)

    // Verificar solapamiento
    if (startAt < apptEnd && endAt > apptStart) {
      return { available: false, reason: 'Ya existe un turno en este horario' }
    }
  }

  return { available: true }
}
