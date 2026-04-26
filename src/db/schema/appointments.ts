import {
  pgTable,
  uuid,
  date,
  time,
  integer,
  varchar,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import { users } from './users';
import { vehicles } from './vehicles';
import { agencies } from './agencies';
import { services } from './services';

export const appointments = pgTable('appointments', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  vehicleId: uuid('vehicle_id')
    .references(() => vehicles.id, { onDelete: 'cascade' })
    .notNull(),
  agencyId: uuid('agency_id')
    .references(() => agencies.id)
    .notNull(),
  serviceId: uuid('service_id')
    .references(() => services.id)
    .notNull(),
  date: date('date').notNull(),
  startTime: time('start_time').notNull(),
  progress: integer('progress').default(0),
  status: varchar('status', { length: 50 }).default('pending'),
  paymentStatus: varchar('payment_status', { length: 50 }).default('unpaid'),
  stripePaymentIntentId: varchar('stripe_payment_intent_id', { length: 255 }),
  technicianNotes: text('technician_notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export type Appointment = typeof appointments.$inferSelect;
export type NewAppointment = typeof appointments.$inferInsert;
