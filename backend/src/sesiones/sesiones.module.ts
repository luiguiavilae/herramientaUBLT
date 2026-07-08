import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Participante } from './entities/participante.entity';
import { Consentimiento } from './entities/consentimiento.entity';
import { Sesion } from './entities/sesion.entity';
import { RespuestaTarea } from './entities/respuesta-tarea.entity';
import { RespuestaEncuesta } from './entities/respuesta-encuesta.entity';
import { SesionesService } from './sesiones.service';
import { SesionesController } from './sesiones.controller';
import { AuthModule } from '../auth/auth.module';
import { EstudiosModule } from '../estudios/estudios.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Participante, Consentimiento, Sesion, RespuestaTarea, RespuestaEncuesta]),
    AuthModule,
    EstudiosModule,
  ],
  controllers: [SesionesController],
  providers: [SesionesService],
  exports: [SesionesService],
})
export class SesionesModule {}
