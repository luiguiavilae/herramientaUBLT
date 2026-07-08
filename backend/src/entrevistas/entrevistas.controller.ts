import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { EntraIdAuthGuard } from '../auth/entra-id-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { EntrevistaOrchestratorService } from './entrevista-orchestrator.service';

@Controller('interviews')
@UseGuards(EntraIdAuthGuard, RolesGuard)
export class EntrevistasController {
  constructor(private readonly orchestrator: EntrevistaOrchestratorService) {}

  @Get(':id')
  @Roles('researcher', 'pm')
  obtener(@Param('id') id: string) {
    return this.orchestrator.obtenerConMensajes(id);
  }
}
