import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Sesion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  estudioId: string;

  @Column()
  participanteId: string;

  @Column({ type: 'varchar', length: 64, unique: true })
  tokenAcceso: string;

  @Column({ type: 'varchar', length: 64, nullable: true })
  consentimientoId: string | null;

  @Column({ type: 'datetime', nullable: true })
  fechaInicio: Date | null;

  @Column({ type: 'datetime', nullable: true })
  fechaFin: Date | null;
}
