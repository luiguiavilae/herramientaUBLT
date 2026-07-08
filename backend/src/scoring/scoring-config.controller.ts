import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { EntraIdAuthGuard } from '../auth/entra-id-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ScoringConfigService } from './scoring-config.service';
import { PublicarConfigDto } from './dto/publicar-config.dto';

@Controller('admin/scoring-config')
@UseGuards(EntraIdAuthGuard, RolesGuard)
export class ScoringConfigController {
  constructor(private readonly scoringConfigService: ScoringConfigService) {}

  @Get()
  @Roles('admin')
  obtenerVigente() {
    return this.scoringConfigService.obtenerVigente();
  }

  @Put()
  @Roles('admin')
  publicarNuevaVersion(@Body() dto: PublicarConfigDto) {
    return this.scoringConfigService.publicarNuevaVersion(dto);
  }
}
