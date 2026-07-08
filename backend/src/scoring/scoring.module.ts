import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CriterioConstruccion } from './entities/criterio-construccion.entity';
import { PesoMetricaEjecucion } from './entities/peso-metrica-ejecucion.entity';
import { Estudio } from '../estudios/entities/estudio.entity';
import { ScoringConfigService } from './scoring-config.service';
import { ScoringService } from './scoring.service';
import { ScoresController } from './scores.controller';
import { ScoringConfigController } from './scoring-config.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([CriterioConstruccion, PesoMetricaEjecucion, Estudio]), AuthModule],
  controllers: [ScoresController, ScoringConfigController],
  providers: [ScoringConfigService, ScoringService],
  exports: [ScoringConfigService, ScoringService],
})
export class ScoringModule {}
