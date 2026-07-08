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

  @Column({ nullable: true })
  consentimientoId: string | null;

  @Column({ type: 'datetime2', nullable: true })
  fechaInicio: Date | null;

  @Column({ type: 'datetime2', nullable: true })
  fechaFin: Date | null;
}
