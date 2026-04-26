import { Controller, Post, Body, Get, UseGuards, Req } from '@nestjs/common';
import { Request } from 'express';
import { VehiclesService } from './vehicles.service';
import { CustomerAuthGuard } from '../../common/guards/customer-auth.guard';
import { Public } from 'nest-keycloak-connect';
import { VerifyVehicleDto } from './dto/verify-vehicle.dto';

type AuthenticatedRequest = Request & { user: { userId: string } };

@Controller('vehicles')
export class VehiclesController {
  constructor(private vehiclesService: VehiclesService) {}

  @Post('verify')
  @Public()
  async verify(@Body() dto: VerifyVehicleDto) {
    return this.vehiclesService.verifyVehicle(
      dto.immatriculation,
      dto.chassisNumber,
    );
  }

  @Get('my-vehicles')
  @UseGuards(CustomerAuthGuard)
  async getUserVehicles(@Req() req: AuthenticatedRequest) {
    return this.vehiclesService.getUserVehicles(req.user.userId);
  }
}
