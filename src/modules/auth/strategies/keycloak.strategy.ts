import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

interface KeycloakJwtPayload {
  sub: string;
  email?: string | null;
  name?: string | null;
  phone_number?: string | null;
  realm_access?: {
    roles: string[];
  };
  resource_access?: Record<string, { roles: string[] }>;
}

@Injectable()
export class KeycloakStrategy extends PassportStrategy(Strategy, 'keycloak') {
  constructor(config: ConfigService) {
    const keycloakPublicKey = config.get<string>('KEYCLOAK_PUBLIC_KEY');
    if (!keycloakPublicKey) {
      throw new Error('KEYCLOAK_PUBLIC_KEY is not defined');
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
      secretOrKey: keycloakPublicKey,
      algorithms: ['RS256'],
    });
  }

  validate(payload: KeycloakJwtPayload) {
    const roles = payload.realm_access?.roles || [];

    return {
      userId: payload.sub,
      email: payload.email,
      name: payload.name,
      phone_number: payload.phone_number,
      roles,
    };
  }
}
