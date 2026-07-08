import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Estudio } from './entities/estudio.entity';
import { Tarea } from './entities/tarea.entity';
import { PrototipoRef } from './entities/prototipo-ref.entity';
import { PreguntaEncuesta } from './entities/pregunta-encuesta.entity';
import { EstudiosService } from './estudios.service';
import { EstudiosController } from './estudios.controller';
import { TareasController } from './tareas.controller';
import { PreguntasEncuestaController } from './preguntas-encuesta.controller';
import { PrototiposController } from './prototipos.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Estudio, Tarea, PrototipoRef, PreguntaEncuesta]), AuthModule],
  controllers: [EstudiosController, TareasController, PreguntasEncuestaController, PrototiposController],
  providers: [EstudiosService],
  exports: [EstudiosService],
})
export class EstudiosModule {}
