import { z } from 'zod'
import { ApiResponse, ErrorCode } from '@/types/api'

// Error de aplicación personalizado
export class AppError extends Error {
  constructor(
    message: string,
    public code: ErrorCode,
    public statusCode: number = 400
  ) {
    super(message)
    this.name = 'AppError'
  }
}

// Helpers para crear errores comunes
export const Errors = {
  slotUnavailable: () =>
    new AppError(
      'El horario seleccionado ya no está disponible',
      'SLOT_UNAVAILABLE',
      409
    ),

  outsideBusinessHours: () =>
    new AppError(
      'El horario está fuera del horario de atención del negocio',
      'OUTSIDE_BUSINESS_HOURS',
      400
    ),

  slotBlocked: (reason?: string) =>
    new AppError(
      reason || 'Este horario no está disponible por configuración del negocio',
      'SLOT_BLOCKED',
      400
    ),

  invalidStatusTransition: (from: string, to: string) =>
    new AppError(
      `No se puede cambiar el estado de "${from}" a "${to}"`,
      'INVALID_STATUS_TRANSITION',
      400
    ),

  notFound: (resource: string) =>
    new AppError(
      `${resource} no encontrado`,
      'NOT_FOUND',
      404
    ),

  unauthorized: () =>
    new AppError(
      'No autorizado',
      'UNAUTHORIZED',
      401
    ),

  invalidInput: (details: string) =>
    new AppError(
      `Datos inválidos: ${details}`,
      'INVALID_INPUT',
      400
    ),
} as const

// Manejador centralizado de errores para Server Actions
export function handleActionError(error: unknown): ApiResponse<never> {
  const timestamp = new Date().toISOString()

  if (error instanceof AppError) {
    return {
      success: false,
      error: error.message,
      code: error.code,
      meta: { timestamp },
    }
  }

  if (error instanceof z.ZodError) {
    const details = error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ')
    return {
      success: false,
      error: `Datos inválidos: ${details}`,
      code: 'INVALID_INPUT',
      meta: { timestamp },
    }
  }

  // Log del error inesperado
  console.error('Unexpected error:', error)

  return {
    success: false,
    error: 'Error interno del servidor. Intenta de nuevo más tarde.',
    code: 'INTERNAL_ERROR',
    meta: { timestamp },
  }
}

// Wrapper para Server Actions
export async function withErrorHandling<T>(
  action: () => Promise<T>
): Promise<ApiResponse<T>> {
  try {
    const result = await action()
    return {
      success: true,
      data: result,
      meta: { timestamp: new Date().toISOString() },
    }
  } catch (error) {
    return handleActionError(error)
  }
}
