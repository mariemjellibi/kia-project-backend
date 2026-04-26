// src/db/schema/relations.ts
import { relations } from 'drizzle-orm';
import {
  users,
  vehicles,
  appointments,
  complaints,
  reviews,
  agencies,
  services,
} from '../index';

export const usersRelations = relations(users, ({ many }) => ({
  vehicles: many(vehicles),
  appointments: many(appointments),
  complaints: many(complaints),
  reviews: many(reviews),
}));

export const vehiclesRelations = relations(vehicles, ({ one, many }) => ({
  user: one(users, { fields: [vehicles.userId], references: [users.id] }),
  appointments: many(appointments),
}));

export const appointmentsRelations = relations(appointments, ({ one }) => ({
  user: one(users, { fields: [appointments.userId], references: [users.id] }),
  vehicle: one(vehicles, {
    fields: [appointments.vehicleId],
    references: [vehicles.id],
  }),
  agency: one(agencies, {
    fields: [appointments.agencyId],
    references: [agencies.id],
  }),
  service: one(services, {
    fields: [appointments.serviceId],
    references: [services.id],
  }),
}));

export const complaintsRelations = relations(complaints, ({ one }) => ({
  user: one(users, { fields: [complaints.userId], references: [users.id] }),
  appointment: one(appointments, {
    fields: [complaints.appointmentId],
    references: [appointments.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  user: one(users, { fields: [reviews.userId], references: [users.id] }),
  appointment: one(appointments, {
    fields: [reviews.appointmentId],
    references: [appointments.id],
  }),
}));
