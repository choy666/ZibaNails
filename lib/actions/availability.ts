'use server'

import { db } from '@/db'
import { appointments, blockedSlots, businessConfig, services } from '@/db/schema'
import { withErrorHandling } from '@/lib/errors'
import { ApiResponse } from '@/types/api'
import { eq, and, between, gte, lte, or } from 'drizzle-orm'
import { calculateAvailableSlots, hasAvailableSlots, TimeSlot, DayAvailability } from '@/lib/availability'
import { isDateEnabled, getBusinessHoursForDate } from '@/lib/business-hours'
import { startOfDay, endOfDay, eachDayOfInterval, format as formatDate } from 'date-fns'

export interface AvailableSlotsResponse {
  date: string
  slots: TimeSlot[]
  businessHours: { open: string; close: string } | null
}

/**
 * Obtiene los slots disponibles para un día específico y servicio
 */
export async function getAvailableSlots(
  dateStr: string,
  serviceId: number
): Promise<ApiResponse<AvailableSlotsResponse>> {
  return withErrorHandling(async () => {
    const date = new Date(dateStr)
    const dayStart = startOfDay(date)
    const dayEnd = endOfDay(date)

    // Obtener servicio
    const [service] = await db
      .select({ duration: services.duration })
      .from(services)
      .where(eq(services.id, serviceId))
      .limit(1)

    if (!service) {
      throw new Error('Servicio no encontrado')
    }

    // Obtener configuración del negocio
    const [config] = await db.select().from(businessConfig).limit(1)
    if (!config) {
      throw new Error('Configuración no encontrada')
    }

    const workSchedule = config.workSchedule as Record<string, { open: string; close: string; enabled: boolean }>

    // Verificar si el día está habilitado
    if (!isDateEnabled(workSchedule, date)) {
      return {
        date: dateStr,
        slots: [],
        businessHours: null,
      }
    }

    // Obtener turnos existentes del día
    const existingAppointments = await db
      .select()
      .from(appointments)
      .where(
        and(
          between(appointments.startAt, dayStart, dayEnd),
          or(
            eq(appointments.status, 'pendiente'),
            eq(appointments.status, 'confirmado')
          )
        )
      )

    // Obtener bloqueos del día
    const dayBlockedSlots = await db
      .select()
      .from(blockedSlots)
      .where(
        and(
          gte(blockedSlots.date, formatDate(dayStart, 'yyyy-MM-dd')),
          lte(blockedSlots.date, formatDate(dayEnd, 'yyyy-MM-dd'))
        )
      )

    // Calcular slots disponibles
    const slots = calculateAvailableSlots(
      date,
      service.duration,
      workSchedule,
      existingAppointments,
      dayBlockedSlots,
      config.slotDuration || 30
    )

    const businessHours = getBusinessHoursForDate(workSchedule, date)

    return {
      date: dateStr,
      slots,
      businessHours,
    }
  })
}

/**
 * Obtiene el calendario de disponibilidad para un mes
 * Retorna qué días tienen disponibilidad
 */
export async function getAvailabilityCalendar(
  year: number,
  month: number
): Promise<ApiResponse<DayAvailability[]>> {
  return withErrorHandling(async () => {
    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0) // Último día del mes

    const days = eachDayOfInterval({ start: startDate, end: endDate })

    // Obtener configuración
    const [config] = await db.select().from(businessConfig).limit(1)
    if (!config) {
      throw new Error('Configuración no encontrada')
    }

    const workSchedule = config.workSchedule as Record<string, { open: string; close: string; enabled: boolean }>

    // Obtener bloqueos del mes
    const blocked = await db
      .select()
      .from(blockedSlots)
      .where(
        and(
          gte(blockedSlots.date, formatDate(startDate, 'yyyy-MM-dd')),
          lte(blockedSlots.date, formatDate(endDate, 'yyyy-MM-dd'))
        )
      )

    // Obtener turnos activos del mes
    const activeAppointments = await db
      .select()
      .from(appointments)
      .where(
        and(
          between(appointments.startAt, startDate, endDate),
          or(
            eq(appointments.status, 'pendiente'),
            eq(appointments.status, 'confirmado')
          )
        )
      )

    // Calcular disponibilidad para cada día
    const calendar: DayAvailability[] = days.map((day) => ({
      date: day,
      hasAvailability: hasAvailableSlots(day, workSchedule, activeAppointments, blocked),
      slots: [], // No incluimos los slots individuales para optimizar
    }))

    return calendar
  })
}

/**
 * Verifica si un horario específico está disponible
 * Útil para validación antes de confirmar
 */
export async function checkSlotAvailability(
  dateStr: string,
  timeStr: string,
  serviceId: number
): Promise<ApiResponse<{ available: boolean; reason?: string }>> {
  return withErrorHandling(async () => {
    const [service] = await db
      .select({ duration: services.duration })
      .from(services)
      .where(eq(services.id, serviceId))
      .limit(1)

    if (!service) {
      throw new Error('Servicio no encontrado')
    }

    // Construir fecha completa
    const [hours, minutes] = timeStr.split(':').map(Number)
    const date = new Date(dateStr)
    date.setHours(hours, minutes, 0, 0)

    const endAt = new Date(date)
    endAt.setMinutes(endAt.getMinutes() + service.duration)

    const slotsResult = await getAvailableSlots(dateStr, serviceId)

    if (!slotsResult.success || !slotsResult.data) {
      return { available: false, reason: 'Error al verificar disponibilidad' }
    }

    const slot = slotsResult.data.slots.find((s) => s.time === timeStr)

    if (!slot) {
      return { available: false, reason: 'Horario no válido' }
    }

    return {
      available: slot.available,
      reason: slot.reason,
    }
  })
}
