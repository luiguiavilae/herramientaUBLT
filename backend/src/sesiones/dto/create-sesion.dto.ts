import { IsString } from 'class-validator';

export class CreateSesionDto {
  @IsString()
  estudioId: string;

  @IsString()
  participanteId: string;
}
