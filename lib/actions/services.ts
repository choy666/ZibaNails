import { db } from '@/db'
import { services } from '@/db/schema'
import { serviceSchema } from '@/lib/validations/appointment'
import { eq, desc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

export async function getServices() {
  return db
    .select()
    .from(services)
    .where(eq(services.isActive, true))
    .orderBy(desc(services.createdAt))
}

export async function getAllServices() {
  return db.select().from(services).orderBy(desc(services.createdAt))
}

export async function getServiceById(id: number) {
  const result = await db
    .select()
    .from(services)
    .where(eq(services.id, id))
    .limit(1)

  return result[0] || null
}

export async function createService(formData: FormData) {
  try {
    const raw = Object.fromEntries(formData)
    const validated = serviceSchema.parse({
      name: raw.name,
      description: raw.description,
      price: parseInt(raw.price as string, 10) * 100,
      duration: parseInt(raw.duration as string, 10),
      category: raw.category,
      isActive: raw.isActive === 'true',
      imageUrl: raw.imageUrl,
    })

    const [service] = await db.insert(services).values(validated).returning()

    revalidatePath('/admin/servicios')

    return { success: true, service }
  } catch (error) {
    console.error('Error creating service:', error)
    return { error: 'Error al crear el servicio' }
  }
}

export async function updateService(id: number, formData: FormData) {
  try {
    const raw = Object.fromEntries(formData)
    const validated = serviceSchema.parse({
      name: raw.name,
      description: raw.description,
      price: parseInt(raw.price as string, 10) * 100,
      duration: parseInt(raw.duration as string, 10),
      category: raw.category,
      isActive: raw.isActive === 'true',
      imageUrl: raw.imageUrl,
    })

    const [service] = await db
      .update(services)
      .set(validated)
      .where(eq(services.id, id))
      .returning()

    revalidatePath('/admin/servicios')

    return { success: true, service }
  } catch (error) {
    console.error('Error updating service:', error)
    return { error: 'Error al actualizar el servicio' }
  }
}

export async function deleteService(id: number) {
  try {
    await db.delete(services).where(eq(services.id, id))

    revalidatePath('/admin/servicios')

    return { success: true }
  } catch (error) {
    console.error('Error deleting service:', error)
    return { error: 'Error al eliminar el servicio' }
  }
}
