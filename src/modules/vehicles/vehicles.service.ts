import { Injectable, BadRequestException } from '@nestjs/common';
import { DrizzleService } from '../../common/drizzle/drizzle.service';
import { vehicles } from '../../db/schema/vehicles';
import { eq, or, sql } from 'drizzle-orm';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { AxiosResponse } from 'axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class VehiclesService {
  constructor(
    private drizzle: DrizzleService,
    private http: HttpService,
    private config: ConfigService,
  ) {}

  async verifyVehicle(immatriculation: string, chassisNumber: string) {
    const existing = await this.drizzle.db
      .select()
      .from(vehicles)
      .where(
        or(
          eq(vehicles.immatriculation, immatriculation),
          eq(vehicles.chassisNumber, chassisNumber),
        ),
      )
      .limit(1);

    if (existing.length) {
      return { verified: true, vehicleId: existing[0].id };
    }

    const isValid = await this.verifyWithKiaKorea(chassisNumber);
    if (!isValid) {
      throw new BadRequestException(
        'Vehicle is not a Kia or verification failed',
      );
    }

    return { verified: true, vehicleId: null };
  }

  private async verifyWithKiaKorea(chassisNumber: string): Promise<boolean> {
    try {
      const apiUrl = this.config.get<string>('KIA_KOREA_API_URL');
      const apiKey = this.config.get<string>('KIA_KOREA_API_KEY');
      if (!apiUrl || !apiKey) {
        return (
          chassisNumber.toUpperCase().startsWith('KNA') ||
          chassisNumber.toUpperCase().startsWith('KNC')
        );
      }

      const response = await firstValueFrom(
        this.http.post<{ isKia?: boolean }>(apiUrl, {
          chassisNumber,
          apiKey,
        }),
      );
      const typedResponse: AxiosResponse<{ isKia?: boolean }> = response;
      return typedResponse.data.isKia === true;
    } catch {
      return (
        chassisNumber.toUpperCase().startsWith('KNA') ||
        chassisNumber.toUpperCase().startsWith('KNC')
      );
    }
  }

  async getUserVehicles(userId: string) {
    const result = await this.drizzle.db.execute(
      sql`SELECT DISTINCT v.* FROM vehicles v
           JOIN appointments a ON a.vehicle_id = v.id
           WHERE a.user_id = ${userId}`,
    );
    return result.rows;
  }
}
