import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

interface CustomerJwtPayload {
  userId?: string;
  phone?: string | null;
}

@Injectable()
export class CustomerJwtStrategy extends PassportStrategy(
  Strategy,
  'customer-jwt',
) {
  constructor(config: ConfigService) {
    const jwtSecret = config.get<string>('JWT_SECRET');
    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not defined');
    }
    const jwtFromRequest = (req: Request): string | null => {
      const authHeader = req.headers.authorization;
      if (!authHeader) return null;
      const [scheme, token] = authHeader.split(' ');
      return scheme === 'Bearer' && token ? token : null;
    };

    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    super({
      jwtFromRequest,
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
    });
  }

  validate(payload: CustomerJwtPayload) {
    if (!payload.userId) {
      throw new UnauthorizedException();
    }
    return { userId: payload.userId, phone: payload.phone };
  }
}
