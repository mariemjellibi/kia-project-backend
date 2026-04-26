import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateComplaintDto {
  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsUUID()
  @IsOptional()
  appointmentId?: string;

  @IsString()
  @IsOptional()
  fileUrl?: string;
}
