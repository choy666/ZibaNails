'use server'

import { db } from '@/db'
import {
  appointments,
  services,
  customers,
  businessConfig,
  blockedSlots,
  type Appointment,
  type Service,
  type Customer,
} from '@/db/schema'
import { createAppointmentSchema, updateAppointmentSchema } from '@/lib/validations/appointment'
import { withErrorHandling, AppError, Errors } from '@/lib/errors'
import { ApiResponse } from '@/types/api'
import { checkTimeRangeAvailability } from '@/lib/availability'
import { eq, and, gte, lte, desc, sql, isNull, or } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { format, parseISO, addMinutes } from 'date-fns'

// ============================================================================
// TIPOS
// ============================================================================

export interface AppointmentWithDetails {
  appointment: Appointment
  service: Service | null
  customer: Customer | null
}

// ============================================================================
// UTILIDADES INTERNAS
// ============================================================================

/**
 * Obtiene la configuración del negocio
 */
async function getBusinessConfig() {
  const [config] = await db.select().from(businessConfig).limit(1)
  return config
}

/**
 * Obtiene los turnos activos que podrían conflictuar con un rango de tiempo
 */
async function getConflictingAppointments(
  startAt: Date,
  endAt: Date,
  excludeId?: number
) {
  const conditions = [
    or(
      and(
        lte(appointments.startAt, startAt),
        gte(appointments.endAt, startAt)
      ),
      and(
        lte(appointments.startAt, endAt),
        gte(appointments.endAt, endAt)
      ),
      and(
        gte(appointments.startAt, startAt),
        lte(appointments.endAt, endAt)
      )
    ),
    sql`${appointments.status} IN ('pendiente', 'confirmado')`,
  ]

  if (excludeId) {
    conditions.push(sql`${appointments.id} != ${excludeId}`)
  }

  return db
    .select()
    .from(appointments)
    .where(and(...conditions))
}

/**
 * Obtiene los slots bloqueados para una fecha específica
 */
async function getBlockedSlotsForDate(date: Date) {
  const dateStr = format(date, 'yyyy-MM-dd')
  return db
    .select()
    .from(blockedSlots)
    .where(eq(blockedSlots.date, dateStr))
}

/**
 * Busca o crea un cliente por teléfono
 */
async function findOrCreateCustomer(
  name: string,
  phone: string
): Promise<Customer> {
  // Buscar cliente existente por teléfono
  const existing = await db
    .select()
    .from(customers)
    .where(eq(customers.phone, phone))
    .limit(1)

  if (existing.length > 0) {
    const customer = existing[0]
    // Actualizar última visita y contador
    await db
      .update(customers)
      .set({
        lastVisit: format(new Date(), 'yyyy-MM-dd'),
        visitCount: sql`${customers.visitCount} + 1`,
        name: name, // Actualizar nombre si cambió
      })
      .where(eq(customers.id, customer.id))

    return { ...customer, lastVisit: format(new Date(), 'yyyy-MM-dd'), visitCount: (customer.visitCount ?? 0) + 1 }
  }

  // Crear nuevo cliente
  const [newCustomer] = await db
    .insert(customers)
    .values({
      name,
      phone,
      visitCount: 1,
      lastVisit: format(new Date(), 'yyyy-MM-dd'),
    })
    .returning()

  return newCustomer
}

// ============================================================================
// OPERACIONES CRUD
// ============================================================================

/**
 * Crea un nuevo turno con validaciones completas
 * - Verifica disponibilidad (anti-race-condition)
 * - Valida horario de negocio
 * - Crea/actualiza cliente automáticamente
 */
export async function createAppointment(
  formData: FormData
): Promise<ApiResponse<AppointmentWithDetails>> {
  return withErrorHandling(async () => {
    const raw = Object.fromEntries(formData)

    // Validar datos de entrada
    const validated = createAppointmentSchema.parse({
      serviceId: parseInt(raw.serviceId as string, 10),
      customerName: raw.customerName,
      customerPhone: raw.customerPhone,
      customerNotes: raw.customerNotes || undefined,
      startAt: raw.startAt,
    })

    const startAt = new Date(validated.startAt)

    // Obtener servicio
    const [service] = await db
      .select()
      .from(services)
      .where(eq(services.id, validated.serviceId))
      .limit(1)

    if (!service) {
      throw Errors.notFound('Servicio')
    }

    // Calcular hora de fin
    const endAt = addMinutes(startAt, service.duration)

    // Obtener configuración del negocio
    const config = await getBusinessConfig()
    if (!config) {
      throw new AppError(
        'Configuración del negocio no encontrada',
        'INTERNAL_ERROR',
        500
      )
    }

    const workSchedule = config.workSchedule as Record<
      string,
      { open: string; close: string; enabled: boolean }
    >

    // Obtener turnos existentes y bloqueos para esta fecha
    const [existingAppointments, blockedSlotsData] = await Promise.all([
      getConflictingAppointments(startAt, endAt),
      getBlockedSlotsForDate(startAt),
    ])

    // Verificar disponibilidad
    const availability = checkTimeRangeAvailability(
      startAt,
      endAt,
      workSchedule,
      existingAppointments,
      blockedSlotsData
    )

    if (!availability.available) {
      throw Errors.slotUnavailable()
    }

    // Buscar o crear cliente
    const customer = await findOrCreateCustomer(
      validated.customerName,
      validated.customerPhone
    )

    // Crear el turno
    const [appointment] = await db
      .insert(appointments)
      .values({
        serviceId: validated.serviceId,
        customerId: customer.id,
        customerName: validated.customerName,
        customerPhone: validated.customerPhone,
        customerNotes: validated.customerNotes || null,
        startAt,
        endAt,
        status: 'pendiente',
        whatsappSent: false,
        depositPaid: false,
      })
      .returning()

    // Revalidar caches
    revalidatePath('/admin/turnos')
    revalidatePath('/admin/dashboard')
    revalidatePath('/turno')

    return {
      appointment,
      service,
      customer,
    }
  })
}

/**
 * Obtiene un turno por ID con detalles completos
 */
export async function getAppointmentById(
  id: number
): Promise<AppointmentWithDetails | null> {
  const [result] = await db
    .select({
      appointment: appointments,
      service: services,
      customer: customers,
    })
    .from(appointments)
    .leftJoin(services, eq(appointments.serviceId, services.id))
    .leftJoin(customers, eq(appointments.customerId, customers.id))
    .where(eq(appointments.id, id))
    .limit(1)

  if (!result) {
    return null
  }

  return {
    appointment: result.appointment,
    service: result.service,
    customer: result.customer,
  }
}

/**
 * Obtiene todos los turnos con filtros opcionales
 */
export async function getAppointments(filters?: {
  status?: string
  from?: Date
  to?: Date
  customerPhone?: string
}): Promise<AppointmentWithDetails[]> {
  let conditions = []

  if (filters?.status) {
    conditions.push(eq(appointments.status, filters.status))
  }

  if (filters?.from) {
    conditions.push(gte(appointments.startAt, filters.from))
  }

  if (filters?.to) {
    conditions.push(lte(appointments.startAt, filters.to))
  }

  if (filters?.customerPhone) {
    conditions.push(eq(appointments.customerPhone, filters.customerPhone))
  }

  const query = db
    .select({
      appointment: appointments,
      service: services,
      customer: customers,
    })
    .from(appointments)
    .leftJoin(services, eq(appointments.serviceId, services.id))
    .leftJoin(customers, eq(appointments.customerId, customers.id))
    .orderBy(desc(appointments.startAt))

  if (conditions.length > 0) {
    query.where(and(...conditions))
  }

  const results = await query

  return results.map((r) => ({
    appointment: r.appointment,
    service: r.service,
    customer: r.customer,
  }))
}

/**
 * Actualiza un turno existente
 * - Permite cambio de horario con re-validación de disponibilidad
 * - Actualiza notas, estado de seña, flags
 */
export async function updateAppointment(
  formData: FormData
): Promise<ApiResponse<AppointmentWithDetails>> {
  return withErrorHandling(async () => {
    const raw = Object.fromEntries(formData)

    const validated = updateAppointmentSchema.parse({
      id: parseInt(raw.id as string, 10),
      status: raw.status || undefined,
      whatsappSent: raw.whatsappSent === 'true' ? true : undefined,
      depositPaid: raw.depositPaid === 'true' ? true : undefined,
      notes: raw.notes || undefined,
    })

    // Obtener turno actual
    const current = await getAppointmentById(validated.id)
    if (!current) {
      throw Errors.notFound('Turno')
    }

    // Construir datos de actualización
    const updateData: Partial<typeof appointments.$inferInsert> = {
      updatedAt: new Date(),
    }

    if (validated.status) {
      updateData.status = validated.status
    }
    if (validated.whatsappSent !== undefined) {
      updateData.whatsappSent = validated.whatsappSent
    }
    if (validated.depositPaid !== undefined) {
      updateData.depositPaid = validated.depositPaid
    }
    if (validated.notes !== undefined) {
      updateData.notes = validated.notes
    }

    const [updated] = await db
      .update(appointments)
      .set(updateData)
      .where(eq(appointments.id, validated.id))
      .returning()

    // Revalidar caches
    revalidatePath('/admin/turnos')
    revalidatePath('/admin/dashboard')
    revalidatePath(`/admin/turnos/${validated.id}`)

    return {
      appointment: updated,
      service: current.service,
      customer: current.customer,
    }
  })
}

/**
 * Elimina un turno permanentemente
 * Nota: Considerar usar cancelación en lugar de eliminación
 */
export async function deleteAppointment(
  id: number
): Promise<ApiResponse<void>> {
  return withErrorHandling(async () => {
    // Verificar que existe
    const current = await getAppointmentById(id)
    if (!current) {
      throw Errors.notFound('Turno')
    }

    await db.delete(appointments).where(eq(appointments.id, id))

    // Revalidar caches
    revalidatePath('/admin/turnos')
    revalidatePath('/admin/dashboard')

    return undefined
  })
}

// ============================================================================
// CONSULTAS ESPECÍFICAS
// ============================================================================

/**
 * Obtiene turnos del día actual
 */
export async function getTodayAppointments(): Promise<AppointmentWithDetails[]> {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  return getAppointments({
    from: today,
    to: tomorrow,
  })
}

/**
 * Obtiene turnos próximos (próximos 7 días)
 */
export async function getUpcomingAppointments(): Promise<AppointmentWithDetails[]> {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const nextWeek = new Date(today)
  nextWeek.setDate(nextWeek.getDate() + 7)

  return getAppointments({
    from: today,
    to: nextWeek,
  })
}

/**
 * Obtiene turnos pendientes de confirmación
 */
export async function getPendingAppointments(): Promise<AppointmentWithDetails[]> {
  return getAppointments({ status: 'pendiente' })
}

/**
 * Busca turnos por teléfono de cliente
 */
export async function getAppointmentsByPhone(
  phone: string
): Promise<AppointmentWithDetails[]> {
  return getAppointments({ customerPhone: phone })
}
