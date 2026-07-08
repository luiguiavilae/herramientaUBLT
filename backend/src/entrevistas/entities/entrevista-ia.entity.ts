import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum EstadoEntrevista {
  EN_PROGRESO = 'en_progreso',
  FINALIZADA = 'finalizada',
}

@Entity()
export class EntrevistaIA {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  estudioId: string;

  @Column({ unique: true })
  sesionId: string;

  @Column({ type: 'varchar', length: 4000 })
  guiaTopicos: string;

  @Column({ type: 'varchar', length: 32, default: EstadoEntrevista.EN_PROGRESO })
  estado: EstadoEntrevista;

  @Column({ type: 'text', nullable: true })
  transcripcionRef: string | null;

  @Column({ type: 'text', nullable: true })
  resumenIa: string | null;
}
