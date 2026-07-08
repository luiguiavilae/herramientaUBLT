import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class RegistroAuditoria {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  usuarioId: string;

  @Column()
  participanteId: string;

  @Column({ type: 'varchar', length: 200 })
  accion: string;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  timestamp: Date;

  @Column({ type: 'text', nullable: true })
  detalle: string | null;
}
