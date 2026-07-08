import { IsString, IsUrl, MaxLength } from 'class-validator';

export class CreatePrototipoRefDto {
  @IsString()
  @MaxLength(50)
  proveedor: string;

  @IsUrl()
  @MaxLength(2048)
  urlEmbed: string;
}
