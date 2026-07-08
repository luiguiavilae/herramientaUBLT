import { IsString, MaxLength } from 'class-validator';

export class EnviarMensajeDto {
  @IsString()
  @MaxLength(4000)
  texto: string;
}
