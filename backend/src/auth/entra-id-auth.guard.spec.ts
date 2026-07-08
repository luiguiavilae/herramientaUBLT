import { ConfigService } from '@nestjs/config';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { EntraIdAuthGuard } from './entra-id-auth.guard';
import { LocalIdpService } from './local-idp.service';

function buildContext(authorization?: string): ExecutionContext {
  const request: any = { headers: authorization ? { authorization } : {} };
  return {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe('EntraIdAuthGuard (AUTH_MODE=local)', () => {
  const previousAuthMode = process.env.AUTH_MODE;
  let localIdp: LocalIdpService;
  let guard: EntraIdAuthGuard;

  beforeAll(() => {
    process.env.AUTH_MODE = 'local';
  });

  afterAll(() => {
    process.env.AUTH_MODE = previousAuthMode;
  });

  beforeEach(() => {
    localIdp = new LocalIdpService();
    localIdp.onModuleInit();
    guard = new EntraIdAuthGuard(new ConfigService(), localIdp);
  });

  it('acepta un token emitido por el identity provider local', async () => {
    const token = localIdp.signToken({ sub: 'user-1', roles: ['researcher'] });
    const context = buildContext(`Bearer ${token}`);
    await expect(guard.canActivate(context)).resolves.toBe(true);
  });

  it('rechaza la petición si no hay header Authorization', async () => {
    const context = buildContext(undefined);
    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rechaza un token firmado por un identity provider local distinto', async () => {
    const otroIdp = new LocalIdpService();
    otroIdp.onModuleInit();
    const token = otroIdp.signToken({ sub: 'user-1', roles: ['researcher'] });
    const context = buildContext(`Bearer ${token}`);
    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
