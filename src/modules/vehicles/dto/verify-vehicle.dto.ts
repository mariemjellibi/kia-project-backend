import { IsNotEmpty, IsString } from 'class-validator';

export class VerifyVehicleDto {
  @IsString()
  @IsNotEmpty()
  immatriculation: string;

  @IsString()
  @IsNotEmpty()
  chassisNumber: string;
}
