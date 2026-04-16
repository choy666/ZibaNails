import { z } from 'zod'

// Estados válidos de turnos (nuevos estados production-ready)
export const appointmentStatusEnum = z.enum([
  'pendiente',
  'confirmado',    // reemplaza 'aprobado'
  'cancelado',     // reemplaza 'rechazado' parcialmente
  'completado',
  'no_asistio',
])

export type AppointmentStatus = z.infer<typeof appointmentStatusEnum>

// Estados que permiten que otro turno ocupe el mismo horario
export const terminalStatuses: AppointmentStatus[] = ['cancelado', 'completado', 'no_asistio']

// Estados activos (ocupan tiempo en el calendario)
export const activeStatuses: AppointmentStatus[] = ['pendiente', 'confirmado']

export const createAppointmentSchema = z.object({
  serviceId: z.number().positive('Servicio requerido'),
  customerName: z
    .string()
    .min(2, 'Nombre mínimo 2 caracteres')
    .max(100, 'Nombre máximo 100 caracteres'),
  customerPhone: z
    .string()
    .regex(/^\+?[\d\s-]{8,20}$/, 'Teléfono inválido')
    .transform((v) => v.replace(/\s/g, '').replace(/-/g, '')),
  customerNotes: z.string().max(500).optional(),
  startAt: z
    .string()
    .datetime({ message: 'Fecha inválida' })
    .refine((d) => new Date(d) > new Date(), 'La fecha debe ser futura'),
})

// Schema para actualización básica (status, flags)
export const updateAppointmentSchema = z.object({
  id: z.number().positive(),
  status: appointmentStatusEnum.optional(),
  whatsappSent: z.boolean().optional(),
  depositPaid: z.boolean().optional(),
  notes: z.string().max(1000).optional(),
})

// Schema para transición de estado con validación de negocio
export const transitionStatusSchema = z.object({
  id: z.number().positive(),
  newStatus: appointmentStatusEnum,
  reason: z.string().max(500).optional(), // Requerido para cancelaciones
  notifyCustomer: z.boolean().default(true),
})

// Schema para cancelación (requiere motivo)
export const cancelAppointmentSchema = z.object({
  id: z.number().positive(),
  cancellationReason: z.string().min(1, 'Debes indicar el motivo de cancelación').max(500),
  notifyCustomer: z.boolean().default(true),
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
export type TransitionStatusInput = z.infer<typeof transitionStatusSchema>
export type CancelAppointmentInput = z.infer<typeof cancelAppointmentSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ServiceInput = z.infer<typeof serviceSchema>
export type BusinessConfigInput = z.infer<typeof businessConfigSchema>
