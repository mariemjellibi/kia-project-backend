import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  private otpStore = new Map<string, { otp: string; expires: number }>();

  constructor(
    private jwtService: JwtService,
    private usersService: UsersService,
  ) {}

  sendOtp(phone: string, vehicleId?: string) {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const ttl = 300;
    void vehicleId;

    this.otpStore.set(phone, { otp, expires: Date.now() + ttl * 1000 });

    console.log(`[OTP] ${phone} -> ${otp}`);
    return { message: 'OTP sent successfully' };
  }

  async verifyOtp(phone: string, otp: string, vehicleId?: string) {
    let storedOtp: string | null = null;
    void vehicleId;

    const record = this.otpStore.get(phone);
    if (record && record.expires > Date.now()) {
      storedOtp = record.otp;
      this.otpStore.delete(phone);
    }

    if (!storedOtp || storedOtp !== otp) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    let user = await this.usersService.findByPhone(phone);
    if (!user) {
      user = await this.usersService.create({ phone });
    }

    const payload = { userId: user.id, phone: user.phone };
    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET,
      expiresIn: '7d',
    });

    return { accessToken, user };
  }
}
