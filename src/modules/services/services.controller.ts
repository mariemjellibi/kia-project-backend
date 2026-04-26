import { Controller, Get, Param } from '@nestjs/common';
import { ServicesService } from './services.service';
import { Public } from 'nest-keycloak-connect';

@Controller('services')
export class ServicesController {
  constructor(private servicesService: ServicesService) {}

  @Get('agency/:agencyId')
  @Public()
  getByAgency(@Param('agencyId') agencyId: string) {
    return this.servicesService.getByAgency(agencyId);
  }
}
