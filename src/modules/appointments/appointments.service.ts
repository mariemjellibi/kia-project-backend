import { Injectable, NotFoundException } from '@nestjs/common';
import { DrizzleService } from '../../common/drizzle/drizzle.service';
import { appointments, NewAppointment } from '../../db';
import { eq } from 'drizzle-orm';
import { CreateAppointmentDto } from './dto/create-appointment.dto';

@Injectable()
export class AppointmentsService {
  constructor(private drizzle: DrizzleService) {}

  async create(userId: string, data: CreateAppointmentDto) {
    const payload: Omit<NewAppointment, 'id'> = {
      ...data,
      userId,
      progress: 0,
      status: 'pending',
      paymentStatus: 'unpaid',
    };

    const [appointment] = await this.drizzle.db
      .insert(appointments)
      .values(payload)
      .returning();
    return appointment;
  }

  async getUserAppointments(userId: string) {
    return this.drizzle.db
      .select()
      .from(appointments)
      .where(eq(appointments.userId, userId));
  }

  async getOne(id: string, userId: string) {
    const [appointment] = await this.drizzle.db
      .select()
      .from(appointments)
      .where(eq(appointments.id, id));
    if (!appointment || appointment.userId !== userId)
      throw new NotFoundException();
    return appointment;
  }

  async updateStatus(
    id: string,
    status: string,
    progress: number,
    notes?: string,
  ) {
    await this.drizzle.db
      .update(appointments)
      .set({ status, progress, technicianNotes: notes })
      .where(eq(appointments.id, id));
    return { success: true };
  }
}
