import { Module } from '@nestjs/common';
import { EntraIdAuthGuard } from './entra-id-auth.guard';
import { RolesGuard } from './roles.guard';
import { LocalIdpService } from './local-idp.service';
import { LocalAuthController } from './local-auth.controller';

@Module({
  controllers: [LocalAuthController],
  providers: [EntraIdAuthGuard, RolesGuard, LocalIdpService],
  exports: [EntraIdAuthGuard, RolesGuard, LocalIdpService],
})
export class AuthModule {}
