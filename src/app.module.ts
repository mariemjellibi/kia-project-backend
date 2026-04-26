import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import {
  KeycloakConnectModule,
  AuthGuard,
  ResourceGuard,
  RoleGuard,
} from 'nest-keycloak-connect';
import { KeycloakConfigModule } from './config/config.module';
import { KeycloakConfigService } from './config/keycloak-config.service';
import { DrizzleModule } from './common/drizzle/drizzle.module'; // ✅ add if you have it (for Drizzle)
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { VehiclesModule } from './modules/vehicles/vehicles.module';
import { AgenciesModule } from './modules/agencies/agencies.module';
import { ServicesModule } from './modules/services/services.module';
import { AppointmentsModule } from './modules/appointments/appointments.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { FeedbackModule } from './modules/feedback/feedback.module';
import { OcrModule } from './modules/ocr/ocr.module';
import { AdminModule } from './modules/admin/admin.module';
import { TestController } from './test/test.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    KeycloakConnectModule.registerAsync({
      useExisting: KeycloakConfigService,
      imports: [KeycloakConfigModule],
    }),
    DrizzleModule, // <-- your Drizzle setup (if missing, create it)
    AuthModule,
    UsersModule,
    VehiclesModule,
    AgenciesModule,
    ServicesModule,
    AppointmentsModule,
    PaymentsModule,
    FeedbackModule,
    OcrModule,
    AdminModule,
  ],
  controllers: [TestController],
  providers: [
    // { provide: APP_GUARD, useClass: AuthGuard },
   // { provide: APP_GUARD, useClass: ResourceGuard },
    //{ provide: APP_GUARD, useClass: RoleGuard },
  ],
})
export class AppModule {}
