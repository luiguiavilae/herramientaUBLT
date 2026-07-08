import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { EntraIdAuthGuard } from '../auth/entra-id-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { EstudiosService } from './estudios.service';
import { CreatePrototipoRefDto } from './dto/create-prototipo-ref.dto';

@Controller('studies')
@UseGuards(EntraIdAuthGuard, RolesGuard)
export class PrototiposController {
  constructor(private readonly estudiosService: EstudiosService) {}

  @Post(':estudioId/prototypes')
  @Roles('researcher', 'pm')
  crear(@Param('estudioId') estudioId: string, @Body() dto: CreatePrototipoRefDto) {
    return this.estudiosService.agregarPrototipo(estudioId, dto);
  }
}
