import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { EntraIdAuthGuard } from '../auth/entra-id-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { InsightsService } from './insights.service';
import { CreateHallazgoDto } from './dto/create-hallazgo.dto';
import { AddTagsDto } from './dto/add-tags.dto';

@Controller('insights')
@UseGuards(EntraIdAuthGuard, RolesGuard)
@Roles('researcher', 'pm')
export class InsightsController {
  constructor(private readonly insightsService: InsightsService) {}

  @Post()
  crear(@Body() dto: CreateHallazgoDto, @Req() req: { user: { sub: string } }) {
    return this.insightsService.crear(dto, req.user.sub);
  }

  @Get()
  buscar(
    @Query('query') query?: string,
    @Query('tags') tags?: string,
    @Query('entrevistaId') entrevistaId?: string,
  ) {
    return this.insightsService.buscar(query, tags, entrevistaId);
  }

  @Post(':id/tags')
  agregarTags(@Param('id') id: string, @Body() dto: AddTagsDto) {
    return this.insightsService.agregarTags(id, dto.nombres);
  }
}
