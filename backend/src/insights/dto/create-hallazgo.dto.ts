import { IsArray, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateHallazgoDto {
  @IsString()
  estudioId: string;

  @IsOptional()
  @IsString()
  entrevistaId?: string;

  @IsString()
  @MaxLength(4000)
  texto: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
