import { Column, Entity, JoinTable, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Tag } from './tag.entity';

@Entity()
export class Hallazgo {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  estudioId: string;

  @Column({ type: 'varchar', length: 64, nullable: true })
  entrevistaId: string | null;

  @Column({ type: 'text' })
  texto: string;

  @Column({ type: 'varchar', length: 100 })
  creadoPor: string;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  creadoEn: Date;

  @ManyToMany(() => Tag, { cascade: true })
  @JoinTable({ name: 'hallazgo_tags' })
  tags: Tag[];
}
