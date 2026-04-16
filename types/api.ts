// Tipos estandarizados para respuestas de Server Actions

export interface ApiResponse<T = void> {
  success: boolean
  data?: T
  error?: string
  code?: ErrorCode
  meta?: {
    timestamp: string
  }
}

export type ErrorCode =
  | 'INVALID_INPUT'
  | 'SLOT_UNAVAILABLE'
  | 'OUTSIDE_BUSINESS_HOURS'
  | 'SLOT_BLOCKED'
  | 'INVALID_STATUS_TRANSITION'
  | 'NOT_FOUND'
  | 'UNAUTHORIZED'
  | 'CONFLICT'
  | 'INTERNAL_ERROR'

export interface PaginationMeta {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: {
    timestamp: string
    pagination: PaginationMeta
  }
}
