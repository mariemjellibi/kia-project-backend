import {
  pgTable,
  uuid,
  varchar,
  boolean,
  integer,
  timestamp,
} from 'drizzle-orm/pg-core';
import { users } from './users';

export const vehicles = pgTable('vehicles', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  immatriculation: varchar('immatriculation', { length: 50 }),
  immatriculationType: varchar('immatriculation_type', { length: 10 }),
  chassisNumber: varchar('chassis_number', { length: 50 }).unique().notNull(),
  brand: varchar('brand', { length: 50 }).notNull().default('Kia'),
  model: varchar('model', { length: 100 }).notNull(),
  year: integer('year'),
  isForeign: boolean('is_foreign').default(false),
  countryOfOrigin: varchar('country_of_origin', { length: 100 }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export type Vehicle = typeof vehicles.$inferSelect;
export type NewVehicle = typeof vehicles.$inferInsert;
