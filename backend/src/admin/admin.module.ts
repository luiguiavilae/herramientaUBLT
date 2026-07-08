import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegistroAuditoria } from './entities/registro-auditoria.entity';
import { AuditoriaService } from './auditoria.service';
import { AuditLogController } from './audit-log.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([RegistroAuditoria]), AuthModule],
  controllers: [AuditLogController],
  providers: [AuditoriaService],
  exports: [AuditoriaService],
})
export class AdminModule {}
