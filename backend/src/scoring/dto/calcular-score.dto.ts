import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';

export class PuntajeCriterioDto {
  @IsString()
  codigo: string;

  @IsNumber()
  puntaje: number;
}

export class MetricasEjecucionDto {
  @IsNumber()
  tasaFinalizacionPct: number;

  @IsNumber()
  tiempoObjetivoSeg: number;

  @IsNumber()
  tiempoRealPromedioSeg: number;

  @IsOptional()
  @IsNumber()
  umux?: number;

  @IsOptional()
  @IsNumber()
  umuxLite?: number;

  @IsNumber()
  seqPromedio: number;
}

export class CalcularScoreDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PuntajeCriterioDto)
  puntajesConstruccion: PuntajeCriterioDto[];

  @ValidateNested()
  @Type(() => MetricasEjecucionDto)
  metricas: MetricasEjecucionDto;
}
