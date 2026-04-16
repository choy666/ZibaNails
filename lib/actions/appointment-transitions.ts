'use server'

import { db } from '@/db'
import { appointments, appointmentHistory, customers } from '@/db/schema'
import {
  AppointmentStatus,
  transitionStatusSchema,
  cancelAppointmentSchema,
} from '@/lib/validations/appointment'
import { withErrorHandling, AppError, Errors } from '@/lib/errors'
import { ApiResponse } from '@/types/api'
import { statusConfig, isValidTransition } from '@/lib/transitions'
import { eq, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { format } from 'date-fns'
import { getAppointmentById } from './appointments'

// ============================================================================
// TRANSICIONES DE ESTADO
// ============================================================================

/**
 * Transiciona un turno a un nuevo estado con validación completa
 * Registra el cambio en el historial y actualiza timestamps correspondientes
 */
export async function transitionAppointmentStatus(
  formData: FormData
): Promise<ApiResponse<typeof appointments.$inferSelect>> {
  return withErrorHandling(async () => {
    const raw = Object.fromEntries(formData)
    
    const validated = transitionStatusSchema.parse({
      id: parseInt(raw.id as string, 10),
      newStatus: raw.newStatus as AppointmentStatus,
      reason: raw.reason || undefined,
      notifyCustomer: raw.notifyCustomer !== 'false',
    })

    // Obtener turno actual
    const current = await getAppointmentById(validated.id)
    if (!current) {
      throw Errors.notFound('Turno')
    }

    const currentStatus = current.appointment.status as AppointmentStatus
    const newStatus = validated.newStatus

    // Validar transición permitida
    if (!isValidTransition(currentStatus, newStatus)) {
      throw new AppError(
        `No se puede cambiar el estado de "${statusConfig[currentStatus].label}" a "${statusConfig[newStatus].label}"`,
        'INVALID_STATUS_TRANSITION',
        400
      )
    }

    // Si es cancelación, requerir motivo
    if (newStatus === 'cancelado' && !validated.reason) {
      throw new AppError(
        'Debes indicar el motivo de la cancelación',
        'INVALID_INPUT',
        400
      )
    }

    // Construir datos de actualización
    const updateData: Partial<typeof appointments.$inferInsert> = {
      status: newStatus,
      updatedAt: new Date(),
    }

    // Actualizar timestamp según estado
    const now = new Date()
    switch (newStatus) {
      case 'confirmado':
        updateData.confirmedAt = now
        break
      case 'cancelado':
        updateData.cancelledAt = now
        updateData.cancellationReason = validated.reason || null
        break
      case 'completado':
      case 'no_asistio':
        updateData.completedAt = now
        break
    }

    // Ejecutar actualización
    const [updated] = await db
      .update(appointments)
      .set(updateData)
      .where(eq(appointments.id, validated.id))
      .returning()

    // Registrar en historial
    await db.insert(appointmentHistory).values({
      appointmentId: validated.id,
      previousStatus: currentStatus,
      newStatus,
      reason: validated.reason,
      createdAt: now,
    })

    // Revalidar caches
    revalidatePath('/admin/turnos')
    revalidatePath('/admin/dashboard')
    revalidatePath(`/admin/turnos/${validated.id}`)

    return updated
  })
}

/**
 * Confirma un turno pendiente
 * Acción rápida desde el panel
 */
export async function confirmAppointment(
  appointmentId: number,
  options?: { notifyCustomer?: boolean }
): Promise<ApiResponse<typeof appointments.$inferSelect>> {
  const formData = new FormData()
  formData.append('id', appointmentId.toString())
  formData.append('newStatus', 'confirmado')
  formData.append('notifyCustomer', options?.notifyCustomer !== false ? 'true' : 'false')
  
  return transitionAppointmentStatus(formData)
}

/**
 * Cancela un turno con motivo
 */
export async function cancelAppointment(
  formData: FormData
): Promise<ApiResponse<typeof appointments.$inferSelect>> {
  const raw = Object.fromEntries(formData)
  
  const validated = cancelAppointmentSchema.parse({
    id: parseInt(raw.id as string, 10),
    cancellationReason: raw.cancellationReason,
    notifyCustomer: raw.notifyCustomer !== 'false',
  })

  // Reutilizar transition con el motivo
  const transitionForm = new FormData()
  transitionForm.append('id', validated.id.toString())
  transitionForm.append('newStatus', 'cancelado')
  transitionForm.append('reason', validated.cancellationReason)
  transitionForm.append('notifyCustomer', validated.notifyCustomer.toString())

  return transitionAppointmentStatus(transitionForm)
}

/**
 * Marca un turno como completado
 */
export async function completeAppointment(
  appointmentId: number
): Promise<ApiResponse<typeof appointments.$inferSelect>> {
  const formData = new FormData()
  formData.append('id', appointmentId.toString())
  formData.append('newStatus', 'completado')
  
  return transitionAppointmentStatus(formData)
}

/**
 * Marca un turno como no asistió
 */
export async function markNoShow(
  appointmentId: number
): Promise<ApiResponse<typeof appointments.$inferSelect>> {
  const formData = new FormData()
  formData.append('id', appointmentId.toString())
  formData.append('newStatus', 'no_asistio')
  
  return transitionAppointmentStatus(formData)
}

// ============================================================================
// ACCIONES ADICIONALES
// ============================================================================

/**
 * Toggle del estado de depósito pagado
 */
export async function toggleDepositStatus(
  appointmentId: number,
  depositPaid: boolean
): Promise<ApiResponse<typeof appointments.$inferSelect>> {
  return withErrorHandling(async () => {
    const [updated] = await db
      .update(appointments)
      .set({
        depositPaid,
        updatedAt: new Date(),
      })
      .where(eq(appointments.id, appointmentId))
      .returning()

    if (!updated) {
      throw Errors.notFound('Turno')
    }

    revalidatePath('/admin/turnos')
    revalidatePath('/admin/dashboard')

    return updated
  })
}

/**
 * Marca que se envió WhatsApp al cliente
 */
export async function markWhatsAppSent(
  appointmentId: number,
  messageType: 'confirmation' | 'reminder' | 'cancellation' | 'custom' = 'custom'
): Promise<ApiResponse<typeof appointments.$inferSelect>> {
  return withErrorHandling(async () => {
    const [updated] = await db
      .update(appointments)
      .set({
        whatsappSent: true,
        updatedAt: new Date(),
      })
      .where(eq(appointments.id, appointmentId))
      .returning()

    if (!updated) {
      throw Errors.notFound('Turno')
    }

    revalidatePath('/admin/turnos')

    return updated
  })
}

/**
 * Agrega notas internas al turno
 */
export async function addAppointmentNotes(
  appointmentId: number,
  notes: string
): Promise<ApiResponse<typeof appointments.$inferSelect>> {
  return withErrorHandling(async () => {
    const [updated] = await db
      .update(appointments)
      .set({
        notes,
        updatedAt: new Date(),
      })
      .where(eq(appointments.id, appointmentId))
      .returning()

    if (!updated) {
      throw Errors.notFound('Turno')
    }

    revalidatePath('/admin/turnos')

    return updated
  })
}

// ============================================================================
// CONSULTAS DE HISTORIAL
// ============================================================================

/**
 * Obtiene el historial de cambios de un turno
 */
export async function getAppointmentHistory(
  appointmentId: number
): Promise<ApiResponse<(typeof appointmentHistory.$inferSelect)[]>> {
  return withErrorHandling(async () => {
    const history = await db
      .select()
      .from(appointmentHistory)
      .where(eq(appointmentHistory.appointmentId, appointmentId))
      .orderBy(sql`${appointmentHistory.createdAt} desc`)

    return history
  })
}
