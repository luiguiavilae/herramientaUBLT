import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class RespuestaTarea {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  sesionId: string;

  @Column()
  tareaId: string;

  @Column({ type: 'int' })
  tiempoSeg: number;

  @Column()
  exito: boolean;

  @Column({ type: 'varchar', length: 2048, nullable: true })
  eventosRef: string | null;
}
