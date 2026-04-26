import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { ConfigService } from '@nestjs/config';
import { DrizzleService } from '../../common/drizzle/drizzle.service';
import { appointments } from '../../db';
import { eq } from 'drizzle-orm';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;

  constructor(
    private config: ConfigService,
    private drizzle: DrizzleService,
  ) {
    const stripeSecretKey = config.get<string>('STRIPE_SECRET_KEY');
    if (!stripeSecretKey) {
      throw new Error('STRIPE_SECRET_KEY is not defined');
    }

    this.stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2026-03-25.dahlia',
    });
  }

  async createPaymentIntent(appointmentId: string, amount: number) {
    const intent = await this.stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: 'usd',
      metadata: { appointmentId },
    });
    await this.drizzle.db
      .update(appointments)
      .set({ stripePaymentIntentId: intent.id })
      .where(eq(appointments.id, appointmentId));
    return { clientSecret: intent.client_secret };
  }
}
