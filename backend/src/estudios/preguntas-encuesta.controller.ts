import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { EntraIdAuthGuard } from '../auth/entra-id-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { EstudiosService } from './estudios.service';
import { CreatePreguntaEncuestaDto } from './dto/create-pregunta-encuesta.dto';

@Controller('studies')
@UseGuards(EntraIdAuthGuard, RolesGuard)
export class PreguntasEncuestaController {
  constructor(private readonly estudiosService: EstudiosService) {}

  @Post(':estudioId/survey-questions')
  @Roles('researcher', 'pm')
  crear(@Param('estudioId') estudioId: string, @Body() dto: CreatePreguntaEncuestaDto) {
    return this.estudiosService.agregarPreguntaEncuesta(estudioId, dto);
  }
}
