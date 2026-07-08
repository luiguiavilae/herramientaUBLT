import { Body, Controller, ForbiddenException, Post } from '@nestjs/common';
import { LocalIdpService } from './local-idp.service';
import { DevLoginDto } from './dto/dev-login.dto';

/**
 * Endpoint de solo-demo: emite un token firmado por el identity provider local.
 * Se autodeshabilita si AUTH_MODE no es "local", incluso si este codigo llegara
 * a desplegarse por error junto con Entra ID real.
 */
@Controller('auth')
export class LocalAuthController {
  constructor(private readonly localIdp: LocalIdpService) {}

  @Post('dev-login')
  devLogin(@Body() dto: DevLoginDto) {
    if ((process.env.AUTH_MODE ?? 'local') !== 'local') {
      throw new ForbiddenException('dev-login solo esta disponible con AUTH_MODE=local');
    }
    const accessToken = this.localIdp.signToken({ sub: dto.sub, roles: dto.roles });
    return { accessToken };
  }
}
