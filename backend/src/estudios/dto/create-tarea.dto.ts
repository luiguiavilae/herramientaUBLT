import { IsInt, IsString, Min, MaxLength } from 'class-validator';

export class CreateTareaDto {
  @IsString()
  @MaxLength(500)
  enunciado: string;

  @IsString()
  @MaxLength(500)
  criterioExito: string;

  @IsInt()
  @Min(1)
  tiempoObjetivoSeg: number;

  @IsInt()
  @Min(0)
  orden: number;
}
