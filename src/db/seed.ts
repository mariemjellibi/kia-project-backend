// src/db/seed.ts
import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { faker } from '@faker-js/faker';
import * as schema from './index'; // ✅ index.ts in the same folder

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const db = drizzle(pool, { schema });

// Helper to get types
type User = typeof schema.users.$inferSelect;
type Vehicle = typeof schema.vehicles.$inferSelect;
type Agency = typeof schema.agencies.$inferSelect;
type Service = typeof schema.services.$inferSelect;
type Appointment = typeof schema.appointments.$inferSelect;

async function seed() {
  console.log('🌱 Seeding database...');

  // 1. Users
  const users: User[] = [];
  for (let i = 0; i < 10; i++) {
    const raw = faker.string.numeric(8);
    const phone = `+216 ${raw.slice(0, 2)} ${raw.slice(2, 5)} ${raw.slice(5, 8)}`;
    const [user] = await db
      .insert(schema.users)
      .values({
        email: faker.internet.email(),
        phone,
        fullName: faker.person.fullName(),
        isActive: true,
      })
      .returning();
    users.push(user);
  }
  console.log(`✅ Created ${users.length} users`);

  // 2. Vehicles
  const vehicles: Vehicle[] = [];
  for (const user of users) {
    const vehicleCount = faker.number.int({ min: 1, max: 3 });
    for (let i = 0; i < vehicleCount; i++) {
      const isForeign = faker.datatype.boolean();
      const [vehicle] = await db
        .insert(schema.vehicles)
        .values({
          userId: user.id,
          immatriculation: isForeign
            ? null
            : `${faker.number.int({ min: 1, max: 9999 })} TUN ${faker.number.int({ min: 1, max: 999 })}`,
          immatriculationType: isForeign
            ? null
            : faker.helpers.arrayElement(['TUN', 'RS', 'CD']),
          chassisNumber: faker.vehicle.vin(),
          brand: 'Kia',
          model: faker.helpers.arrayElement([
            'Picanto',
            'Rio',
            'Ceed',
            'Sportage',
            'Sorento',
            'Stonic',
            'Niro',
          ]),
          year: faker.number.int({ min: 2015, max: 2025 }),
          isForeign,
          countryOfOrigin: isForeign ? faker.location.country() : null,
        })
        .returning();
      vehicles.push(vehicle);
    }
  }
  console.log(`✅ Created ${vehicles.length} vehicles`);

  // 3. Agencies (fixed data)
  const agenciesData = [
    {
      name: 'Kia Tunis Centre',
      address: 'Avenue Habib Bourguiba, Tunis',
      lat: 36.8065,
      lng: 10.1815,
      phone: '+21671234567',
      email: 'tunis@kia.tn',
    },
    {
      name: 'Kia Sfax',
      address: 'Route de Gabès, Sfax',
      lat: 34.7393,
      lng: 10.7603,
      phone: '+21674456789',
      email: 'sfax@kia.tn',
    },
    {
      name: 'Kia Sousse',
      address: 'Boulevard du 14 Janvier, Sousse',
      lat: 35.8256,
      lng: 10.6371,
      phone: '+21673456789',
      email: 'sousse@kia.tn',
    },
  ];
  const agencies: Agency[] = [];
  for (const agency of agenciesData) {
    const [a] = await db
      .insert(schema.agencies)
      .values({
        name: agency.name,
        address: agency.address,
        latitude: agency.lat.toString(),
        longitude: agency.lng.toString(),
        phone: agency.phone,
        email: agency.email,
        openingHours: {
          monday: '08:00-18:00',
          tuesday: '08:00-18:00',
          wednesday: '08:00-18:00',
          thursday: '08:00-18:00',
          friday: '08:00-18:00',
          saturday: '08:00-13:00',
          sunday: 'closed',
        },
        isActive: true,
      })
      .returning();
    agencies.push(a);
  }
  console.log(`✅ Created ${agencies.length} agencies`);

  // 4. Services
  const servicesData = [
    {
      name: 'Service Rapide',
      durationMinutes: 30,
      price: 5000,
      description: 'Vidange, filtres, contrôle rapide',
    },
    {
      name: 'Diagnostic',
      durationMinutes: 60,
      price: 10000,
      description: 'Diagnostic électronique complet',
    },
    {
      name: 'Réparation',
      durationMinutes: 120,
      price: 30000,
      description: 'Réparation mécanique ou carrosserie',
    },
    {
      name: 'Visite 1000',
      durationMinutes: 90,
      price: 15000,
      description: 'Révision complète des 1000 km',
    },
  ];
  const services: Service[] = [];
  for (const s of servicesData) {
    const [service] = await db.insert(schema.services).values(s).returning();
    services.push(service);
  }
  console.log(`✅ Created ${services.length} services`);

  // 5. Appointments
  const appointments: Appointment[] = [];
  const statuses = [
    'pending',
    'confirmed',
    'in_progress',
    'invoicing',
    'completed',
    'cancelled',
  ];
  for (const user of users) {
    const appointmentCount = faker.number.int({ min: 0, max: 5 });
    for (let i = 0; i < appointmentCount; i++) {
      const userVehicles = vehicles.filter((v) => v.userId === user.id);
      if (userVehicles.length === 0) continue;
      const vehicle = faker.helpers.arrayElement(userVehicles);
      const agency = faker.helpers.arrayElement(agencies);
      const service = faker.helpers.arrayElement(services);
      const date = faker.date.between({ from: '2024-01-01', to: '2025-12-31' });
      const startTime = `${faker.number.int({ min: 8, max: 16 })}:00`;
      const status = faker.helpers.arrayElement(statuses);
      let progress = 0;
      if (status === 'completed') progress = 100;
      else if (status === 'invoicing') progress = 75;
      else if (status === 'in_progress') progress = 50;
      else if (status === 'confirmed') progress = 25;

      const [appointment] = await db
        .insert(schema.appointments)
        .values({
          userId: user.id,
          vehicleId: vehicle.id,
          agencyId: agency.id,
          serviceId: service.id,
          date: date.toISOString().split('T')[0],
          startTime,
          progress,
          status,
          paymentStatus: faker.helpers.arrayElement(['unpaid', 'paid']),
          technicianNotes: faker.helpers.maybe(() => faker.lorem.sentence(), {
            probability: 0.3,
          }),
        })
        .returning();
      appointments.push(appointment);
    }
  }
  console.log(`✅ Created ${appointments.length} appointments`);

  // 6. Complaints
  const completedAppointments = appointments.filter(
    (a) => a.status === 'completed',
  );
  for (const appointment of completedAppointments) {
    if (faker.datatype.boolean({ probability: 0.2 })) {
      await db
        .insert(schema.complaints)
        .values({
          userId: appointment.userId,
          appointmentId: appointment.id,
          subject: faker.helpers.arrayElement([
            'Mauvaise qualité',
            'Retard',
            'Facturation excessive',
            'Accueil médiocre',
          ]),
          description: faker.lorem.paragraph(),
          status: faker.helpers.arrayElement([
            'open',
            'in_progress',
            'resolved',
          ]),
        })
        .returning();
    }
  }
  console.log(`✅ Created complaints`);

  // 7. Reviews
  for (const appointment of completedAppointments) {
    if (faker.datatype.boolean({ probability: 0.7 })) {
      await db
        .insert(schema.reviews)
        .values({
          userId: appointment.userId,
          appointmentId: appointment.id,
          rating: faker.number.int({ min: 1, max: 5 }),
          comment: faker.lorem.sentence(),
        })
        .returning();
    }
  }
  console.log(`✅ Created reviews`);

  console.log('🎉 Seeding complete!');
  await pool.end();
}

seed().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
