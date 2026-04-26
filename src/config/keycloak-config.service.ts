import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  KeycloakConnectOptions,
  KeycloakConnectOptionsFactory,
  PolicyEnforcementMode,
  TokenValidation,
} from 'nest-keycloak-connect';

@Injectable()
export class KeycloakConfigService implements KeycloakConnectOptionsFactory {
  constructor(private config: ConfigService) {}

  createKeycloakConnectOptions(): KeycloakConnectOptions {
    return {
      authServerUrl: this.config.get(
        'KEYCLOAK_AUTH_SERVER_URL',
        'http://localhost:8080',
      ),
      realm: this.config.get('KEYCLOAK_REALM', 'kia-realm'),
      clientId: this.config.get('KEYCLOAK_CLIENT_ID', 'kia-backend'),
      secret: this.config.get('KEYCLOAK_SECRET', ''),
      logLevels: ['verbose'],
      useNestLogger: false,
      policyEnforcement: PolicyEnforcementMode.PERMISSIVE,
      tokenValidation: TokenValidation.OFFLINE, // Use OFFLINE to avoid live calls if you don't have Keycloak running
    };
  }
}
