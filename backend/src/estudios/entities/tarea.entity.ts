import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Estudio } from './estudio.entity';

@Entity()
export class Tarea {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Estudio, (estudio) => estudio.tareas, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'estudioId' })
  estudio: Estudio;

  @Column()
  estudioId: string;

  @Column({ type: 'varchar', length: 500 })
  enunciado: string;

  @Column({ type: 'varchar', length: 500 })
  criterioExito: string;

  @Column({ type: 'int' })
  tiempoObjetivoSeg: number;

  @Column({ type: 'int', default: 0 })
  orden: number;
}
