import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { EntraIdAuthGuard } from '../auth/entra-id-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { SesionesService } from './sesiones.service';
import { EstudiosService } from '../estudios/estudios.service';
import { CreateSesionDto } from './dto/create-sesion.dto';
import { RegistrarConsentimientoDto } from './dto/registrar-consentimiento.dto';
import { RegistrarRespuestaTareaDto } from './dto/registrar-respuesta-tarea.dto';
import { RegistrarRespuestaEncuestaDto } from './dto/registrar-respuesta-encuesta.dto';

@Controller('sessions')
export class SesionesController {
  constructor(
    private readonly sesionesService: SesionesService,
    private readonly estudiosService: EstudiosService,
  ) {}

  @Post()
  @UseGuards(EntraIdAuthGuard, RolesGuard)
  @Roles('researcher', 'pm')
  crear(@Body() dto: CreateSesionDto) {
    return this.sesionesService.crear(dto);
  }

  @Get(':token')
  obtener(@Param('token') token: string) {
    return this.sesionesService.obtenerPorToken(token);
  }

  @Get(':token/study')
  async obtenerEstudioParaParticipante(@Param('token') token: string) {
    const sesion = await this.sesionesService.obtenerPorToken(token);
    const estudio = await this.estudiosService.obtener(sesion.estudioId);
    return {
      id: estudio.id,
      tipo: estudio.tipo,
      titulo: estudio.titulo,
      tareas: estudio.tareas,
      prototipos: estudio.prototipos,
      preguntasEncuesta: estudio.preguntasEncuesta,
    };
  }

  @Post(':token/consent')
  registrarConsentimiento(@Param('token') token: string, @Body() dto: RegistrarConsentimientoDto) {
    return this.sesionesService.registrarConsentimiento(token, dto);
  }

  @Post(':token/task-responses')
  registrarRespuestaTarea(@Param('token') token: string, @Body() dto: RegistrarRespuestaTareaDto) {
    return this.sesionesService.registrarRespuestaTarea(token, dto);
  }

  @Post(':token/survey-responses')
  registrarRespuestaEncuesta(@Param('token') token: string, @Body() dto: RegistrarRespuestaEncuestaDto) {
    return this.sesionesService.registrarRespuestaEncuesta(token, dto);
  }
}
