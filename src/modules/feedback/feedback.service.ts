import { Injectable } from '@nestjs/common';
import { DrizzleService } from '../../common/drizzle/drizzle.service';
import { complaints, reviews } from '../../db';
import { CreateComplaintDto } from './dto/create-complaint.dto';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class FeedbackService {
  constructor(private drizzle: DrizzleService) {}

  async createComplaint(userId: string, data: CreateComplaintDto) {
    const [complaint] = await this.drizzle.db
      .insert(complaints)
      .values({ ...data, userId })
      .returning();
    return complaint;
  }

  async createReview(userId: string, data: CreateReviewDto) {
    const [review] = await this.drizzle.db
      .insert(reviews)
      .values({ ...data, userId })
      .returning();
    return review;
  }
}
