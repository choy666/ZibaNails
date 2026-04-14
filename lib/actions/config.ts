import { db } from '@/db'
import { businessConfig } from '@/db/schema'
import { businessConfigSchema } from '@/lib/validations/appointment'
import { eq, desc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

export async function getBusinessConfig() {
  const result = await db
    .select()
    .from(businessConfig)
    .orderBy(desc(businessConfig.id))
    .limit(1)

  return result[0] || null
}

export async function updateBusinessConfig(formData: FormData) {
  try {
    const raw = Object.fromEntries(formData)
    const existing = await getBusinessConfig()

    const workSchedule = JSON.parse((raw.workSchedule as string) || '{}')

    const validated = businessConfigSchema.parse({
      name: raw.name,
      address: raw.address,
      phone: raw.phone,
      instagram: raw.instagram,
      workSchedule,
      slotDuration: parseInt(raw.slotDuration as string, 10) || 60,
      depositPercent: parseInt(raw.depositPercent as string, 10) || 50,
    })

    if (existing) {
      const [config] = await db
        .update(businessConfig)
        .set({
          ...validated,
          updatedAt: new Date(),
        })
        .where(eq(businessConfig.id, existing.id))
        .returning()

      revalidatePath('/admin/configuracion')
      return { success: true, config }
    } else {
      const [config] = await db
        .insert(businessConfig)
        .values(validated)
        .returning()

      revalidatePath('/admin/configuracion')
      return { success: true, config }
    }
  } catch (error) {
    console.error('Error updating business config:', error)
    return { error: 'Error al actualizar la configuración' }
  }
}
