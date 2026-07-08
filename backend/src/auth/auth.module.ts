import { Module } from '@nestjs/common';
import { EntraIdAuthGuard } from './entra-id-auth.guard';
import { RolesGuard } from './roles.guard';

@Module({
  providers: [EntraIdAuthGuard, RolesGuard],
  exports: [EntraIdAuthGuard, RolesGuard],
})
export class AuthModule {}
