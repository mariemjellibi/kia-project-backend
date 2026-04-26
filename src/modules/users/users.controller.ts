import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { Request } from 'express';
import { UsersService } from './users.service';
import { CustomerAuthGuard } from '../../common/guards/customer-auth.guard';

type AuthenticatedRequest = Request & { user: { userId: string } };

@Controller('users')
@UseGuards(CustomerAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('profile')
  async getProfile(@Req() req: AuthenticatedRequest) {
    return this.usersService.findById(req.user.userId);
  }
}
