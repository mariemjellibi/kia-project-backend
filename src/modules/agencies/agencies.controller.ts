import { Controller, Get, Param, Query } from '@nestjs/common';
import { AgenciesService } from './agencies.service';
import { Public } from 'nest-keycloak-connect';

@Controller('agencies')
export class AgenciesController {
  constructor(private agenciesService: AgenciesService) {}

  @Get()
  @Public()
  getAll() {
    return this.agenciesService.getAll();
  }

  @Get(':id')
  @Public()
  getOne(@Param('id') id: string) {
    return this.agenciesService.getOne(id);
  }

  @Get(':id/calendar')
  @Public()
  getCalendar(
    @Param('id') id: string,
    @Query('date') date: string,
    @Query('serviceId') serviceId: string,
  ) {
    return this.agenciesService.getCalendar(id, date, serviceId);
  }
}
