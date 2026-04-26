import { IsNotEmpty, IsNumber, IsUUID, Min } from 'class-validator';

export class CreatePaymentIntentDto {
  @IsUUID()
  @IsNotEmpty()
  appointmentId: string;

  @IsNumber()
  @Min(0)
  amount: number;
}
