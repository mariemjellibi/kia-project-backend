import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../common/guards/roles.guards';
import { Roles } from '../../common/decorators/roles.decorator';

type AdminRequestUser = {
  userId?: string;
  email?: string;
  username?: string;
  roles?: string[];
};

type AdminRequest = Request & { user?: AdminRequestUser };

@Controller('admin')
@UseGuards(AuthGuard('keycloak'), RolesGuard)
export class AdminController {
  @Get('profile')
  @Roles('admin')
  getProfile(@Req() req: AdminRequest) {
    const user = req.user;
    return {
      message: '✅ Admin access granted',
      user: {
        id: user?.userId ?? null,
        email: user?.email ?? null,
        username: user?.username ?? null,
        roles: user?.roles ?? [],
      },
    };
  }

  @Get('agencies')
  @Roles('admin')
  getAllAgencies() {
    return {
      message: 'List of all agencies',
      data: [
        { id: '1', name: 'Kia Tunis Centre', address: 'Tunis' },
        { id: '2', name: 'Kia Sfax', address: 'Sfax' },
      ],
    };
  }

  @Post('agencies')
  @Roles('admin')
  createAgency(@Body() body: Record<string, unknown>) {
    return {
      message: 'Agency created successfully',
      data: body,
    };
  }

  @Put('agencies/:id')
  @Roles('admin')
  updateAgency(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return {
      message: `Agency ${id} updated`,
      data: body,
    };
  }

  @Delete('agencies/:id')
  @Roles('admin')
  deleteAgency(@Param('id') id: string) {
    return {
      message: `Agency ${id} deleted successfully`,
    };
  }

  @Get('statistics')
  @Roles('admin')
  getStatistics() {
    return {
      totalAppointments: 156,
      totalUsers: 48,
      totalVehicles: 92,
      averageRating: 4.7,
      pendingComplaints: 3,
    };
  }

  @Get('complaints')
  @Roles('admin')
  getAllComplaints() {
    return {
      message: 'List of all complaints',
      data: [
        { id: '1', subject: 'Long wait time', status: 'pending' },
        { id: '2', subject: 'Poor service', status: 'resolved' },
      ],
    };
  }

  @Put('complaints/:id/resolve')
  @Roles('admin')
  resolveComplaint(@Param('id') id: string) {
    return {
      message: `Complaint ${id} resolved successfully`,
    };
  }

  @Get('reviews')
  @Roles('admin')
  getAllReviews() {
    return {
      message: 'List of all reviews',
      data: [
        { id: '1', rating: 5, comment: 'Excellent' },
        { id: '2', rating: 4, comment: 'Good service' },
      ],
    };
  }
}
