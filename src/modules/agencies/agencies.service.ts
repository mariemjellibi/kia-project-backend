import { Injectable, NotFoundException } from '@nestjs/common';
import { DrizzleService } from '../../common/drizzle/drizzle.service';
import { agencies } from '../../db/schema/agencies';
import { services } from '../../db/schema/services';
import { appointments } from '../../db/schema/appointments';
import { eq, and } from 'drizzle-orm';

@Injectable()
export class AgenciesService {
  constructor(private drizzle: DrizzleService) {}

  async getAll() {
    return this.drizzle.db.select().from(agencies);
  }

  async getOne(id: string) {
    const [agency] = await this.drizzle.db
      .select()
      .from(agencies)
      .where(eq(agencies.id, id));
    if (!agency) throw new NotFoundException('Agency not found');
    return agency;
  }

  async getCalendar(agencyId: string, date: string, serviceId: string) {
    const [service] = await this.drizzle.db
      .select()
      .from(services)
      .where(eq(services.id, serviceId));
    if (!service) throw new NotFoundException('Service not found');

    const duration = service.durationMinutes;
    const openHour = 8,
      closeHour = 18; // you can read from agency.openingHours

    const booked = await this.drizzle.db
      .select({ startTime: appointments.startTime })
      .from(appointments)
      .where(
        and(eq(appointments.agencyId, agencyId), eq(appointments.date, date)),
      );

    const slots: Array<{ time: string; available: boolean }> = [];
    for (let hour = openHour; hour + duration / 60 <= closeHour; hour++) {
      const start = `${hour.toString().padStart(2, '0')}:00`;
      const isBooked = booked.some((b) => b.startTime === start);
      slots.push({ time: start, available: !isBooked });
    }
    return slots;
  }
}
