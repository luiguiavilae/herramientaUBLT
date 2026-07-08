import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { EntraIdAuthGuard } from '../auth/entra-id-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { EstudiosService } from './estudios.service';
import { CreateEstudioDto } from './dto/create-estudio.dto';

@Controller('studies')
@UseGuards(EntraIdAuthGuard, RolesGuard)
export class EstudiosController {
  constructor(private readonly estudiosService: EstudiosService) {}

  @Post()
  @Roles('researcher', 'pm')
  crear(@Body() dto: CreateEstudioDto, @Req() req: { user: { sub: string } }) {
    return this.estudiosService.crear(dto, req.user.sub);
  }

  @Get(':id')
  @Roles('researcher', 'pm')
  obtener(@Param('id') id: string) {
    return this.estudiosService.obtener(id);
  }

  @Post(':id/publish')
  @Roles('researcher', 'pm')
  publicar(@Param('id') id: string) {
    return this.estudiosService.publicar(id);
  }
}
