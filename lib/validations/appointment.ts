import { z } from 'zod'

export const createAppointmentSchema = z.object({
  serviceId: z.number().positive('Servicio requerido'),
  customerName: z
    .string()
    .min(2, 'Nombre mínimo 2 caracteres')
    .max(100, 'Nombre máximo 100 caracteres'),
  customerPhone: z
    .string()
    .regex(/^\+?[\d\s-]{8,20}$/, 'Teléfono inválido')
    .transform((v) => v.replace(/\s/g, '')),
  customerNotes: z.string().max(500).optional(),
  startAt: z
    .string()
    .datetime()
    .refine((d) => new Date(d) > new Date(), 'Fecha debe ser futura'),
})

export const updateAppointmentSchema = z.object({
  id: z.number().positive(),
  status: z.enum(['pendiente', 'aprobado', 'rechazado']),
  rejectionReason: z.string().max(500).optional(),
  whatsappSent: z.boolean().optional(),
  depositPaid: z.boolean().optional(),
})

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Contraseña mínimo 6 caracteres'),
})

export const serviceSchema = z.object({
  name: z
    .string()
    .min(2, 'Nombre mínimo 2 caracteres')
    .max(100, 'Nombre máximo 100 caracteres'),
  description: z.string().max(500).optional(),
  price: z.number().positive('Precio debe ser positivo'),
  duration: z.number().positive('Duración debe ser positiva'),
  category: z.enum(['unas', 'pestanas', 'combos']),
  isActive: z.boolean().default(true),
  imageUrl: z.string().url().optional(),
})

export const businessConfigSchema = z.object({
  name: z.string().min(2).max(100),
  address: z.string().optional(),
  phone: z.string().min(8).max(20),
  instagram: z.string().optional(),
  workSchedule: z.record(
    z.object({
      open: z.string(),
      close: z.string(),
      enabled: z.boolean(),
    })
  ),
  slotDuration: z.number().positive().default(60),
  depositPercent: z.number().min(0).max(100).default(50),
})

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>
export type UpdateAppointmentInput = z.infer<typeof updateAppointmentSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ServiceInput = z.infer<typeof serviceSchema>
export type BusinessConfigInput = z.infer<typeof businessConfigSchema>
