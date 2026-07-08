import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Tarea } from './tarea.entity';
import { PrototipoRef } from './prototipo-ref.entity';
import { PreguntaEncuesta } from './pregunta-encuesta.entity';

export enum TipoEstudio {
  PROTOTYPE_TEST = 'prototype_test',
  FIVE_SECOND_TEST = 'five_second_test',
  AI_INTERVIEW = 'ai_interview',
}

export enum EstadoEstudio {
  BORRADOR = 'borrador',
  PUBLICADO = 'publicado',
  CERRADO = 'cerrado',
}

@Entity()
export class Estudio {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 32 })
  tipo: TipoEstudio;

  @Column({ type: 'varchar', length: 200 })
  titulo: string;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  objetivo: string | null;

  @Column({ type: 'varchar', length: 4000, nullable: true })
  guiaTopicos: string | null;

  @Column({ type: 'varchar', length: 32, default: EstadoEstudio.BORRADOR })
  estado: EstadoEstudio;

  @Column({ type: 'varchar', length: 100 })
  creadoPor: string;

  @Column({ type: 'varchar', length: 64, nullable: true })
  rubricaVersionId: string | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  ponderacionVersionId: string | null;

  @Column({ type: 'float', nullable: true })
  scoreConstruccion: number | null;

  @Column({ type: 'float', nullable: true })
  scoreEjecucion: number | null;

  @Column({ type: 'float', nullable: true })
  scoreGeneral: number | null;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  creadoEn: Date;

  @OneToMany(() => Tarea, (tarea) => tarea.estudio)
  tareas: Tarea[];

  @OneToMany(() => PrototipoRef, (prototipo) => prototipo.estudio)
  prototipos: PrototipoRef[];

  @OneToMany(() => PreguntaEncuesta, (pregunta) => pregunta.estudio)
  preguntasEncuesta: PreguntaEncuesta[];
}
