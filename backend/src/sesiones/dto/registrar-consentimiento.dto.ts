import { IsString } from 'class-validator';

export class RegistrarConsentimientoDto {
  @IsString()
  versionTexto: string;
}
