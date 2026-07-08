import { IsString } from 'class-validator';

export class RegistrarRespuestaEncuestaDto {
  @IsString()
  preguntaId: string;

  @IsString()
  valor: string;
}
