import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { generateKeyPairSync, KeyObject } from 'crypto';
import * as jwt from 'jsonwebtoken';

/**
 * Identity provider local de reemplazo, SOLO para demostrar el MVP funcionando
 * mientras se aprovisiona el tenant real de Entra ID de BCP (ver plan.md,
 * seccion "Modo demo vs. modo real"). Emite JWT firmados con una clave RSA
 * generada en memoria al arrancar el proceso (no persiste, no es secreto de
 * config) con la misma forma de claims que se espera de Entra ID (sub, roles).
 *
 * NUNCA debe quedar activo (AUTH_MODE=local) en un despliegue con datos reales
 * de clientes. `EntraIdAuthGuard` y este servicio solo se usan en modo local
 * cuando AUTH_MODE=local (el valor por defecto hasta regularizar con Entra ID).
 */
@Injectable()
export class LocalIdpService implements OnModuleInit {
  static readonly ISSUER = 'https://local-dev-idp.herramientaublt.internal/';
  static readonly AUDIENCE = 'herramientaublt-local-dev';

  private readonly logger = new Logger(LocalIdpService.name);
  private privateKey: KeyObject;
  private publicKeyPem: string;

  onModuleInit(): void {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    this.privateKey = privateKey;
    this.publicKeyPem = publicKey.export({ type: 'pkcs1', format: 'pem' }).toString();
    this.logger.warn(
      'AUTH_MODE=local activo: usando un identity provider de desarrollo, NO Entra ID. No usar con datos reales de clientes.',
    );
  }

  getPublicKeyPem(): string {
    return this.publicKeyPem;
  }

  signToken(claims: { sub: string; roles: string[]; preferred_username?: string }): string {
    return jwt.sign(claims, this.privateKey, {
      algorithm: 'RS256',
      issuer: LocalIdpService.ISSUER,
      audience: LocalIdpService.AUDIENCE,
      expiresIn: '8h',
    });
  }
}
