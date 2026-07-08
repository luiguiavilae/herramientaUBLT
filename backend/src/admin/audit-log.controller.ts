import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { EntraIdAuthGuard } from '../auth/entra-id-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AuditoriaService } from './auditoria.service';

@Controller('admin/audit-log')
@UseGuards(EntraIdAuthGuard, RolesGuard)
@Roles('admin')
export class AuditLogController {
  constructor(private readonly auditoriaService: AuditoriaService) {}

  @Get()
  buscar(@Query('participant_id') participantId?: string) {
    return this.auditoriaService.buscarPorParticipante(participantId);
  }
}
