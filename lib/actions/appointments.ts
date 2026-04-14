import { db } from '@/db'
import { appointments, services } from '@/db/schema'
import {
  createAppointmentSchema,
  updateAppointmentSchema,
} from '@/lib/validations/appointment'
import { eq, and, or, gte, lte, between } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

export async function checkOverlap(
  startAt: Date,
  endAt: Date,
  excludeId?: number
): Promise<boolean> {
  const conditions = [
    lte(appointments.startAt, endAt),
    gte(appointments.endAt, startAt),
    or(
      eq(appointments.status, 'aprobado'),
      eq(appointments.status, 'pendiente')
    ),
  ]

  if (excludeId) {
    conditions.push(eq(appointments.id, excludeId))
  }

  const existing = await db
    .select({ id: appointments.id })
    .from(appointments)
    .where(and(...conditions))
    .limit(1)

  return existing.length > 0
}

export async function createAppointment(formData: FormData) {
  try {
    const raw = Object.fromEntries(formData)
    const serviceId = parseInt(raw.serviceId as string, 10)
    const service = await db
      .select({ duration: services.duration })
      .from(services)
      .where(eq(services.id, serviceId))
      .limit(1)

    if (!service.length) {
      return { error: 'Servicio no encontrado' }
    }

    const startAt = new Date(raw.startAt as string)
    const endAt = new Date(startAt)
    endAt.setMinutes(endAt.getMinutes() + service[0].duration)

    const hasOverlap = await checkOverlap(startAt, endAt)
    if (hasOverlap) {
      return { error: 'El horario seleccionado ya no está disponible' }
    }

    const validated = createAppointmentSchema.parse({
      serviceId,
      customerName: raw.customerName,
      customerPhone: raw.customerPhone,
      customerNotes: raw.customerNotes,
      startAt: raw.startAt,
    })

    const [appointment] = await db
      .insert(appointments)
      .values({
        serviceId: validated.serviceId,
        customerName: validated.customerName,
        customerPhone: validated.customerPhone,
        customerNotes: validated.customerNotes || null,
        startAt,
        endAt,
        status: 'pendiente',
      })
      .returning()

    revalidatePath('/admin/turnos')

    return { success: true, appointment }
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return { error: 'Datos inválidos. Verifica los campos.' }
    }
    console.error('Error creating appointment:', error)
    return { error: 'Error al crear el turno. Intenta de nuevo.' }
  }
}

export async function updateAppointment(formData: FormData) {
  try {
    const raw = Object.fromEntries(formData)
    const id = parseInt(raw.id as string, 10)

    const validated = updateAppointmentSchema.parse({
      id,
      status: raw.status,
      rejectionReason: raw.rejectionReason || undefined,
      whatsappSent: raw.whatsappSent === 'true',
      depositPaid: raw.depositPaid === 'true',
    })

    const [appointment] = await db
      .update(appointments)
      .set({
        status: validated.status,
        rejectionReason: validated.rejectionReason || null,
        whatsappSent: validated.whatsappSent,
        depositPaid: validated.depositPaid,
        updatedAt: new Date(),
      })
      .where(eq(appointments.id, id))
      .returning()

    revalidatePath('/admin/turnos')
    revalidatePath('/admin/dashboard')

    return { success: true, appointment }
  } catch (error) {
    console.error('Error updating appointment:', error)
    return { error: 'Error al actualizar el turno' }
  }
}

export async function getAppointments(filters?: {
  status?: string
  from?: Date
  to?: Date
}) {
  const conditions = []

  if (filters?.status) {
    conditions.push(eq(appointments.status, filters.status))
  }

  if (filters?.from && filters?.to) {
    conditions.push(between(appointments.startAt, filters.from, filters.to))
  }

  const query = db
    .select({
      appointment: appointments,
      service: services,
    })
    .from(appointments)
    .leftJoin(services, eq(appointments.serviceId, services.id))

  if (conditions.length > 0) {
    return query.where(and(...conditions)).orderBy(appointments.startAt)
  }

  return query.orderBy(appointments.startAt)
}

export async function getAppointmentById(id: number) {
  const result = await db
    .select({
      appointment: appointments,
      service: services,
    })
    .from(appointments)
    .leftJoin(services, eq(appointments.serviceId, services.id))
    .where(eq(appointments.id, id))
    .limit(1)

  return result[0] || null
}
