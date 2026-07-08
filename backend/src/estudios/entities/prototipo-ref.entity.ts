import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Estudio } from './estudio.entity';

@Entity()
export class PrototipoRef {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Estudio, (estudio) => estudio.prototipos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'estudioId' })
  estudio: Estudio;

  @Column()
  estudioId: string;

  @Column({ type: 'varchar', length: 50 })
  proveedor: string;

  @Column({ type: 'varchar', length: 2048 })
  urlEmbed: string;
}
