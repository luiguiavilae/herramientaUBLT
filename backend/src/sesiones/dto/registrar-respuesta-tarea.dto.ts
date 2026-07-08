import { IsBoolean, IsInt, IsString, Min } from 'class-validator';

export class RegistrarRespuestaTareaDto {
  @IsString()
  tareaId: string;

  @IsInt()
  @Min(0)
  tiempoSeg: number;

  @IsBoolean()
  exito: boolean;
}
