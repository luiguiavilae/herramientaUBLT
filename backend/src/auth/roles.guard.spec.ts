import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';

function buildContext(userRoles: string[]): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => ({ user: { roles: userRoles } }) }),
    getHandler: () => ({}),
    getClass: () => ({}),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  it('permite el acceso cuando el handler no exige roles', () => {
    const reflector = { getAllAndOverride: () => undefined } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(guard.canActivate(buildContext([]))).toBe(true);
  });

  it('permite el acceso a researcher y a pm cuando se exige alguno de los dos', () => {
    const reflector = { getAllAndOverride: () => ['researcher', 'pm'] } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(guard.canActivate(buildContext(['pm']))).toBe(true);
    expect(guard.canActivate(buildContext(['researcher']))).toBe(true);
  });

  it('rechaza el acceso cuando el usuario no tiene ninguno de los roles requeridos', () => {
    const reflector = { getAllAndOverride: () => ['admin'] } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    expect(() => guard.canActivate(buildContext(['researcher']))).toThrow(ForbiddenException);
  });
});
