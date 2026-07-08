import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { SesionesService } from '../sesiones/sesiones.service';
import { EstudiosService } from '../estudios/estudios.service';
import { EntrevistaOrchestratorService } from './entrevista-orchestrator.service';
import { EnviarMensajeDto } from './dto/enviar-mensaje.dto';

@Controller('sessions/:token/interview')
export class InterviewController {
  constructor(
    private readonly sesionesService: SesionesService,
    private readonly estudiosService: EstudiosService,
    private readonly orchestrator: EntrevistaOrchestratorService,
  ) {}

  @Get()
  async obtener(@Param('token') token: string) {
    const sesion = await this.sesionesService.exigirConsentimiento(token);
    const estudio = await this.estudiosService.obtener(sesion.estudioId);
    return this.orchestrator.iniciarEntrevista(sesion.estudioId, sesion.id, estudio.guiaTopicos ?? '');
  }

  @Post('messages')
  async enviarMensaje(@Param('token') token: string, @Body() dto: EnviarMensajeDto) {
    const sesion = await this.sesionesService.exigirConsentimiento(token);
    return this.orchestrator.procesarMensajeParticipante(sesion.id, dto.texto);
  }
}
