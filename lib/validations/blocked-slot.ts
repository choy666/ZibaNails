import { z } from 'zod'

export const blockedSlotSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida (YYYY-MM-DD)'),
  isFullDay: z.boolean().default(false),
  startTime: z
    .string()
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Formato inválido (HH:mm)')
    .optional(),
  endTime: z
    .string()
    .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Formato inválido (HH:mm)')
    .optional(),
  reason: z.string().max(200).optional(),
})
  .refine(
    (data) => {
      // Si no es día completo, se requieren startTime y endTime
      if (!data.isFullDay) {
        return data.startTime && data.endTime
      }
      return true
    },
    {
      message: 'Debes indicar horario de inicio y fin si no es día completo',
      path: ['startTime'],
    }
  )
  .refine(
    (data) => {
      // Validar que endTime sea posterior a startTime
      if (data.startTime && data.endTime) {
        return data.endTime > data.startTime
      }
      return true
    },
    {
      message: 'El horario de fin debe ser posterior al de inicio',
      path: ['endTime'],
    }
  )

export type BlockedSlotInput = z.infer<typeof blockedSlotSchema>
