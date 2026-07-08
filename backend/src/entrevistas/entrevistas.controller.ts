import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import { EntraIdAuthGuard } from '../auth/entra-id-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { EntrevistaOrchestratorService } from './entrevista-orchestrator.service';
import { SesionesService } from '../sesiones/sesiones.service';
import { AuditoriaService } from '../admin/auditoria.service';

@Controller('interviews')
@UseGuards(EntraIdAuthGuard, RolesGuard)
export class EntrevistasController {
  constructor(
    private readonly orchestrator: EntrevistaOrchestratorService,
    private readonly sesionesService: SesionesService,
    private readonly auditoriaService: AuditoriaService,
  ) {}

  @Get(':id')
  @Roles('researcher', 'pm')
  async obtener(@Param('id') id: string, @Req() req: { user: { sub: string } }) {
    const entrevista = await this.orchestrator.obtenerConMensajes(id);
    const sesion = await this.sesionesService.obtenerSinIniciar(entrevista.sesionId);
    await this.auditoriaService.registrar(
      req.user.sub,
      sesion.participanteId,
      `GET /interviews/${id}`,
      'Researcher/PM vio la transcripcion y el resumen de una entrevista',
    );
    return entrevista;
  }
}
