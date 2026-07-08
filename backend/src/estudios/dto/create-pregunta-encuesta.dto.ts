import { IsEnum, IsString, MaxLength } from 'class-validator';
import { TipoPreguntaEncuesta } from '../entities/pregunta-encuesta.entity';

export class CreatePreguntaEncuestaDto {
  @IsEnum(TipoPreguntaEncuesta)
  tipo: TipoPreguntaEncuesta;

  @IsString()
  @MaxLength(500)
  texto: string;
}
