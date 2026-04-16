'use server'

import { db } from '@/db'
import { blockedSlots } from '@/db/schema'
import { withErrorHandling, Errors } from '@/lib/errors'
import { ApiResponse } from '@/types/api'
import { blockedSlotSchema } from '@/lib/validations/blocked-slot'
import { eq, and, gte, lte } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { format } from 'date-fns'

/**
 * Crea un nuevo bloqueo de horario
 */
export async function createBlockedSlot(formData: FormData): Promise<ApiResponse<typeof blockedSlots.$inferSelect>> {
  return withErrorHandling(async () => {
    const raw = Object.fromEntries(formData)

    const validated = blockedSlotSchema.parse({
      date: raw.date,
      isFullDay: raw.isFullDay === 'true',
      startTime: raw.startTime || undefined,
      endTime: raw.endTime || undefined,
      reason: raw.reason || undefined,
    })

    // Verificar si ya existe un bloqueo para ese día
    const existing = await db
      .select()
      .from(blockedSlots)
      .where(eq(blockedSlots.date, validated.date))
      .limit(1)

    if (existing.length > 0) {
      throw new Error('Ya existe un bloqueo para esta fecha')
    }

    const [slot] = await db
      .insert(blockedSlots)
      .values({
        date: validated.date,
        isFullDay: validated.isFullDay,
        startTime: validated.startTime || null,
        endTime: validated.endTime || null,
        reason: validated.reason || null,
      })
      .returning()

    revalidatePath('/admin/bloqueos')
    revalidatePath('/admin/turnos')

    return slot
  })
}

/**
 * Elimina un bloqueo de horario
 */
export async function deleteBlockedSlot(id: number): Promise<ApiResponse<void>> {
  return withErrorHandling(async () => {
    await db.delete(blockedSlots).where(eq(blockedSlots.id, id))

    revalidatePath('/admin/bloqueos')
    revalidatePath('/admin/turnos')
  })
}

/**
 * Obtiene bloqueos para un rango de fechas
 */
export async function getBlockedSlots(
  from: Date,
  to: Date
): Promise<ApiResponse<(typeof blockedSlots.$inferSelect)[]>> {
  return withErrorHandling(async () => {
    const fromStr = format(from, 'yyyy-MM-dd')
    const toStr = format(to, 'yyyy-MM-dd')

    const slots = await db
      .select()
      .from(blockedSlots)
      .where(
        and(
          gte(blockedSlots.date, fromStr),
          lte(blockedSlots.date, toStr)
        )
      )
      .orderBy(blockedSlots.date)

    return slots
  })
}

/**
 * Verifica si una fecha está bloqueada completamente
 */
export async function isDateBlocked(date: Date): Promise<boolean> {
  const dateStr = format(date, 'yyyy-MM-dd')

  const slots = await db
    .select()
    .from(blockedSlots)
    .where(
      and(
        eq(blockedSlots.date, dateStr),
        eq(blockedSlots.isFullDay, true)
      )
    )
    .limit(1)

  return slots.length > 0
}
