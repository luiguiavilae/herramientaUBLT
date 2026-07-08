import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { EntraIdAuthGuard } from '../auth/entra-id-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ScoringService } from './scoring.service';
import { CalcularScoreDto } from './dto/calcular-score.dto';

@Controller('studies/:estudioId/scores')
@UseGuards(EntraIdAuthGuard, RolesGuard)
export class ScoresController {
  constructor(private readonly scoringService: ScoringService) {}

  @Get()
  @Roles('researcher', 'pm')
  obtener(@Param('estudioId') estudioId: string) {
    return this.scoringService.obtenerScores(estudioId);
  }

  @Post('recalculate')
  @Roles('researcher', 'pm')
  recalcular(@Param('estudioId') estudioId: string, @Body() dto: CalcularScoreDto) {
    return this.scoringService.calcularYGuardar(estudioId, dto);
  }
}
