import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { TipoEstudio } from '../entities/estudio.entity';

export class CreateEstudioDto {
  @IsEnum(TipoEstudio)
  tipo: TipoEstudio;

  @IsString()
  @MaxLength(200)
  titulo: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  objetivo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  guiaTopicos?: string;
}
