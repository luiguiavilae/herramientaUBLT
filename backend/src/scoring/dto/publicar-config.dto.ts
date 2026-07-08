import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsEnum, IsNumber, IsString, ValidateNested } from 'class-validator';
import { MetricaEjecucion } from '../entities/peso-metrica-ejecucion.entity';

export class CriterioConstruccionDto {
  @IsString()
  codigo: string;

  @IsString()
  nombre: string;

  @IsString()
  descripcion: string;

  @IsNumber()
  pesoMax: number;
}

export class PesoMetricaEjecucionDto {
  @IsEnum(MetricaEjecucion)
  metrica: MetricaEjecucion;

  @IsNumber()
  peso: number;
}

export class PublicarConfigDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CriterioConstruccionDto)
  criterios: CriterioConstruccionDto[];

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PesoMetricaEjecucionDto)
  pesos: PesoMetricaEjecucionDto[];
}
