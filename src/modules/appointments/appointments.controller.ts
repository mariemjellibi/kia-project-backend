import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { AppointmentsService } from './appointments.service';
import { CustomerAuthGuard } from '../../common/guards/customer-auth.guard';
import { CreateAppointmentDto } from './dto/create-appointment.dto';

type AuthenticatedRequest = Request & { user: { userId: string } };

@Controller('appointments')
@UseGuards(CustomerAuthGuard)
export class AppointmentsController {
  constructor(private appointmentsService: AppointmentsService) {}

  @Post()
  create(@Req() req: AuthenticatedRequest, @Body() body: CreateAppointmentDto) {
    return this.appointmentsService.create(req.user.userId, body);
  }

  @Get()
  getUserAppointments(@Req() req: AuthenticatedRequest) {
    return this.appointmentsService.getUserAppointments(req.user.userId);
  }

  @Get(':id')
  getOne(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.appointmentsService.getOne(id, req.user.userId);
  }
}
