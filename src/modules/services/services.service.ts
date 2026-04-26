import { Injectable } from '@nestjs/common';
import { DrizzleService } from '../../common/drizzle/drizzle.service';
import { services } from '../../db/schema/services';
import { eq } from 'drizzle-orm';

@Injectable()
export class ServicesService {
  constructor(private drizzle: DrizzleService) {}

  async getByAgency(agencyId: string) {
    void agencyId;
    return this.drizzle.db
      .select()
      .from(services)
      .where(eq(services.isActive, true));
  }
}
