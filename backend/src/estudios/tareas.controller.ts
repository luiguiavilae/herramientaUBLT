import { Body, Controller, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { EntraIdAuthGuard } from '../auth/entra-id-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { EstudiosService } from './estudios.service';
import { CreateTareaDto } from './dto/create-tarea.dto';
import { UpdateTareaDto } from './dto/update-tarea.dto';

@Controller()
@UseGuards(EntraIdAuthGuard, RolesGuard)
export class TareasController {
  constructor(private readonly estudiosService: EstudiosService) {}

  @Post('studies/:estudioId/tasks')
  @Roles('researcher', 'pm')
  crear(@Param('estudioId') estudioId: string, @Body() dto: CreateTareaDto) {
    return this.estudiosService.agregarTarea(estudioId, dto);
  }

  @Patch('tasks/:id')
  @Roles('researcher', 'pm')
  actualizar(@Param('id') id: string, @Body() dto: UpdateTareaDto) {
    return this.estudiosService.actualizarTarea(id, dto);
  }
}
