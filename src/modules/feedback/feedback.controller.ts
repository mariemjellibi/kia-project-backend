import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { Request } from 'express';
import { FeedbackService } from './feedback.service';
import { CustomerAuthGuard } from '../../common/guards/customer-auth.guard';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { CreateReviewDto } from './dto/create-review.dto';

type AuthenticatedRequest = Request & { user: { userId: string } };

@Controller('feedback')
@UseGuards(CustomerAuthGuard)
export class FeedbackController {
  constructor(private feedbackService: FeedbackService) {}

  @Post('complaints')
  createComplaint(
    @Req() req: AuthenticatedRequest,
    @Body() body: CreateComplaintDto,
  ) {
    return this.feedbackService.createComplaint(req.user.userId, body);
  }

  @Post('reviews')
  createReview(
    @Req() req: AuthenticatedRequest,
    @Body() body: CreateReviewDto,
  ) {
    return this.feedbackService.createReview(req.user.userId, body);
  }
}
