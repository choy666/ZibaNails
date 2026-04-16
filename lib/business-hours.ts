import { format, getDay } from 'date-fns'
import { es } from 'date-fns/locale'

export interface DaySchedule {
  open: string  // Format: "HH:mm"
  close: string // Format: "HH:mm"
  enabled: boolean
}

export interface WorkSchedule {
  [key: string]: DaySchedule
}

const dayNamesEs = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
]

/**
 * Verifica si un rango de horario está dentro del horario de atención
 */
export function isWithinBusinessHours(
  workSchedule: WorkSchedule,
  startAt: Date,
  endAt: Date
): boolean {
  const dayOfWeek = getDay(startAt)
  const dayName = dayNamesEs[dayOfWeek]
  const dayConfig = workSchedule[dayName]

  // Si el día no está habilitado o no tiene configuración
  if (!dayConfig?.enabled) {
    return false
  }

  const startTime = format(startAt, 'HH:mm')
  const endTime = format(endAt, 'HH:mm')

  // Verificar que el turno completo esté dentro del horario
  return startTime >= dayConfig.open && endTime <= dayConfig.close
}

/**
 * Genera los horarios disponibles para un día específico
 */
export function getBusinessHoursForDate(
  workSchedule: WorkSchedule,
  date: Date
): { open: string; close: string } | null {
  const dayOfWeek = getDay(date)
  const dayName = dayNamesEs[dayOfWeek]
  const dayConfig = workSchedule[dayName]

  if (!dayConfig?.enabled) {
    return null
  }

  return {
    open: dayConfig.open,
    close: dayConfig.close,
  }
}

/**
 * Verifica si una fecha está habilitada para turnos
 */
export function isDateEnabled(
  workSchedule: WorkSchedule,
  date: Date
): boolean {
  const dayOfWeek = getDay(date)
  const dayName = dayNamesEs[dayOfWeek]
  const dayConfig = workSchedule[dayName]

  return dayConfig?.enabled ?? false
}

/**
 * Genera todos los slots de tiempo disponibles para un día
 */
export function generateTimeSlots(
  open: string,
  close: string,
  intervalMinutes: number = 30
): string[] {
  const slots: string[] = []
  const [openHour, openMinute] = open.split(':').map(Number)
  const [closeHour, closeMinute] = close.split(':').map(Number)

  let currentHour = openHour
  let currentMinute = openMinute

  const endMinutes = closeHour * 60 + closeMinute

  while (currentHour * 60 + currentMinute < endMinutes) {
    const timeString = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`
    slots.push(timeString)

    currentMinute += intervalMinutes
    if (currentMinute >= 60) {
      currentHour += Math.floor(currentMinute / 60)
      currentMinute = currentMinute % 60
    }
  }

  return slots
}

/**
 * Formatea horario para display
 */
export function formatTime(timeString: string): string {
  const [hours, minutes] = timeString.split(':')
  const hour = parseInt(hours, 10)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
  return `${displayHour}:${minutes} ${ampm}`
}
