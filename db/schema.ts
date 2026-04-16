import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  date,
  jsonb,
} from 'drizzle-orm/pg-core'

export const businessConfig = pgTable('business_config', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  address: text('address'),
  phone: varchar('phone', { length: 20 }).notNull(),
  instagram: varchar('instagram', { length: 50 }),
  workSchedule: jsonb('work_schedule').notNull(),
  slotDuration: integer('slot_duration').default(60),
  depositPercent: integer('deposit_percent').default(50),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
  price: integer('price').notNull(),
  duration: integer('duration').notNull(),
  category: varchar('category', { length: 50 }).notNull(),
  isActive: boolean('is_active').default(true),
  imageUrl: varchar('image_url', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow(),
})

export const appointments = pgTable('appointments', {
  id: serial('id').primaryKey(),
  serviceId: integer('service_id').references(() => services.id).notNull(),
  customerId: integer('customer_id').references(() => customers.id),
  customerName: varchar('customer_name', { length: 100 }).notNull(),
  customerPhone: varchar('customer_phone', { length: 20 }).notNull(),
  customerNotes: text('customer_notes'),
  startAt: timestamp('start_at').notNull(),
  endAt: timestamp('end_at').notNull(),
  status: varchar('status', { length: 20 }).default('pendiente').notNull(),
  rejectionReason: text('rejection_reason'),
  cancellationReason: text('cancellation_reason'),
  notes: text('notes'), // Notas internas del admin
  whatsappSent: boolean('whatsapp_sent').default(false),
  depositPaid: boolean('deposit_paid').default(false),
  confirmedAt: timestamp('confirmed_at'),
  cancelledAt: timestamp('cancelled_at'),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

export const customers = pgTable('customers', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  phone: varchar('phone', { length: 20 }).notNull().unique(),
  notes: text('notes'),
  visitCount: integer('visit_count').default(0),
  lastVisit: date('last_visit'),
  createdAt: timestamp('created_at').defaultNow(),
})

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 100 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  isAdmin: boolean('is_admin').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

// Tabla para bloqueo manual de horarios
export const blockedSlots = pgTable('blocked_slots', {
  id: serial('id').primaryKey(),
  date: date('date').notNull(),
  startTime: varchar('start_time', { length: 5 }), // null = día completo
  endTime: varchar('end_time', { length: 5 }),     // null = día completo
  reason: text('reason'),                          // motivo del bloqueo
  isFullDay: boolean('is_full_day').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  createdBy: integer('created_by').references(() => users.id),
})

// Historial de cambios de estado para auditoría
export const appointmentHistory = pgTable('appointment_history', {
  id: serial('id').primaryKey(),
  appointmentId: integer('appointment_id').references(() => appointments.id).notNull(),
  previousStatus: varchar('previous_status', { length: 20 }),
  newStatus: varchar('new_status', { length: 20 }).notNull(),
  changedBy: integer('changed_by').references(() => users.id),
  reason: text('reason'),
  createdAt: timestamp('created_at').defaultNow(),
})

export type BusinessConfig = typeof businessConfig.$inferSelect
export type Service = typeof services.$inferSelect
export type Appointment = typeof appointments.$inferSelect
export type Customer = typeof customers.$inferSelect
export type User = typeof users.$inferSelect

export type NewBusinessConfig = typeof businessConfig.$inferInsert
export type NewService = typeof services.$inferInsert
export type NewAppointment = typeof appointments.$inferInsert
export type NewCustomer = typeof customers.$inferInsert
export type NewUser = typeof users.$inferInsert

export type BlockedSlot = typeof blockedSlots.$inferSelect
export type NewBlockedSlot = typeof blockedSlots.$inferInsert

export type AppointmentHistory = typeof appointmentHistory.$inferSelect
export type NewAppointmentHistory = typeof appointmentHistory.$inferInsert
