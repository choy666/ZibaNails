import { z } from 'zod'

export const registerSchema = z.object({
  email: z.string().email('Email inválido').max(100),
  password: z.string().min(6, 'Mínimo 6 caracteres').max(50),
  name: z.string().min(2, 'Mínimo 2 caracteres').max(100),
})

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Contraseña requerida'),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
