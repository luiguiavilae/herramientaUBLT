import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import jwksClient from 'jwks-rsa';
import { verifyEntraIdToken } from './entra-id-token-verifier';
import { LocalIdpService } from './local-idp.service';

/**
 * Verifica el token de acceso contra Entra ID (produccion) o contra el
 * identity provider local (AUTH_MODE=local, ver local-idp.service.ts) mientras
 * no exista el tenant/app registration real de BCP. La logica de verificacion
 * de firma/issuer/audience es la misma en ambos casos; solo cambia de donde
 * viene la clave publica.
 */
@Injectable()
export class EntraIdAuthGuard implements CanActivate {
  private readonly client: ReturnType<typeof jwksClient> | null;
  private readonly issuer: string;
  private readonly audience: string;
  private readonly authMode: 'local' | 'entra-id';

  constructor(
    private readonly config: ConfigService,
    private readonly localIdp: LocalIdpService,
  ) {
    this.authMode = (process.env.AUTH_MODE ?? 'local') === 'entra-id' ? 'entra-id' : 'local';

    if (this.authMode === 'entra-id') {
      const tenantId = this.config.get<string>('ENTRA_TENANT_ID');
      this.audience = this.config.get<string>('ENTRA_CLIENT_ID') ?? '';
      this.issuer = `https://login.microsoftonline.com/${tenantId}/v2.0`;
      this.client = jwksClient({
        jwksUri: `https://login.microsoftonline.com/${tenantId}/discovery/v2.0/keys`,
      });
    } else {
      this.issuer = LocalIdpService.ISSUER;
      this.audience = LocalIdpService.AUDIENCE;
      this.client = null;
    }
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader: string | undefined = request.headers?.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Falta el token de acceso');
    }
    const token = authHeader.slice('Bearer '.length);

    try {
      const claims = await verifyEntraIdToken(
        token,
        { issuer: this.issuer, audience: this.audience },
        (kid) => this.resolveSigningKey(kid),
      );
      request.user = claims;
      return true;
    } catch {
      throw new UnauthorizedException('Token invalido o expirado');
    }
  }

  private resolveSigningKey(kid: string | undefined): Promise<string> {
    if (this.authMode === 'local') {
      return Promise.resolve(this.localIdp.getPublicKeyPem());
    }
    return new Promise<string>((resolve, reject) => {
      this.client!.getSigningKey(kid, (err, key) => {
        if (err || !key) {
          reject(err ?? new Error('No se encontro la clave de firma'));
          return;
        }
        resolve(key.getPublicKey());
      });
    });
  }
}
