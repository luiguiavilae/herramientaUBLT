import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Consentimiento {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  participanteId: string;

  @Column()
  estudioId: string;

  @Column({ type: 'datetime2', default: () => 'CURRENT_TIMESTAMP' })
  fecha: Date;

  @Column({ type: 'varchar', length: 32 })
  versionTexto: string;
}
