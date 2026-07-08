import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Estudio } from '../estudios/entities/estudio.entity';
import { ScoringConfigService } from './scoring-config.service';
import { calcularScoreConstruccion } from './score-construccion.calculator';
import { calcularScoreEjecucion } from './score-ejecucion.calculator';
import { calcularScoreGeneral } from './score-general.calculator';
import { CalcularScoreDto } from './dto/calcular-score.dto';

@Injectable()
export class ScoringService {
  constructor(
    @InjectRepository(Estudio) private readonly estudios: Repository<Estudio>,
    private readonly scoringConfig: ScoringConfigService,
  ) {}

  async calcularYGuardar(estudioId: string, dto: CalcularScoreDto): Promise<Estudio> {
    const estudio = await this.estudios.findOneByOrFail({ id: estudioId });
    const vigente = await this.scoringConfig.obtenerVigente();

    const scoreConstruccion = calcularScoreConstruccion(
      dto.puntajesConstruccion,
      vigente.criterios.map((c) => ({ codigo: c.codigo, pesoMax: c.pesoMax })),
    );
    const scoreEjecucion = calcularScoreEjecucion(
      dto.metricas,
      vigente.pesos.map((p) => ({ metrica: p.metrica, peso: p.peso })),
    );
    const scoreGeneral = calcularScoreGeneral(scoreConstruccion, scoreEjecucion);

    estudio.scoreConstruccion = scoreConstruccion;
    estudio.scoreEjecucion = scoreEjecucion;
    estudio.scoreGeneral = scoreGeneral;
    estudio.rubricaVersionId = vigente.version;
    estudio.ponderacionVersionId = vigente.version;

    return this.estudios.save(estudio);
  }

  async obtenerScores(estudioId: string): Promise<Pick<Estudio, 'scoreConstruccion' | 'scoreEjecucion' | 'scoreGeneral' | 'rubricaVersionId' | 'ponderacionVersionId'>> {
    const estudio = await this.estudios.findOneByOrFail({ id: estudioId });
    return {
      scoreConstruccion: estudio.scoreConstruccion,
      scoreEjecucion: estudio.scoreEjecucion,
      scoreGeneral: estudio.scoreGeneral,
      rubricaVersionId: estudio.rubricaVersionId,
      ponderacionVersionId: estudio.ponderacionVersionId,
    };
  }
}
