import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import jwksClient from 'jwks-rsa';
import { verifyEntraIdToken } from './entra-id-token-verifier';

@Injectable()
export class EntraIdAuthGuard implements CanActivate {
  private readonly client: ReturnType<typeof jwksClient>;
  private readonly issuer: string;
  private readonly audience: string;

  constructor(private readonly config: ConfigService) {
    const tenantId = this.config.get<string>('ENTRA_TENANT_ID');
    this.audience = this.config.get<string>('ENTRA_CLIENT_ID') ?? '';
    this.issuer = `https://login.microsoftonline.com/${tenantId}/v2.0`;
    this.client = jwksClient({
      jwksUri: `https://login.microsoftonline.com/${tenantId}/discovery/v2.0/keys`,
    });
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
        (kid) =>
          new Promise<string>((resolve, reject) => {
            this.client.getSigningKey(kid, (err, key) => {
              if (err || !key) {
                reject(err ?? new Error('No se encontro la clave de firma'));
                return;
              }
              resolve(key.getPublicKey());
            });
          }),
      );
      request.user = claims;
      return true;
    } catch {
      throw new UnauthorizedException('Token invalido o expirado');
    }
  }
}
