import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Estudio } from './estudio.entity';

export enum TipoPreguntaEncuesta {
  CERRADA = 'cerrada',
  ABIERTA = 'abierta',
  UMUX = 'umux',
  UMUX_LITE = 'umux_lite',
  SEQ = 'seq',
}

@Entity()
export class PreguntaEncuesta {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Estudio, (estudio) => estudio.preguntasEncuesta, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'estudioId' })
  estudio: Estudio;

  @Column()
  estudioId: string;

  @Column({ type: 'varchar', length: 32 })
  tipo: TipoPreguntaEncuesta;

  @Column({ type: 'varchar', length: 500 })
  texto: string;
}
