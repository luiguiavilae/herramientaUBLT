import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class CriterioConstruccion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 32 })
  version: string;

  @Column({ type: 'varchar', length: 16 })
  codigo: string;

  @Column({ type: 'varchar', length: 200 })
  nombre: string;

  @Column({ type: 'varchar', length: 500 })
  descripcion: string;

  @Column({ type: 'int' })
  pesoMax: number;

  @Column({ type: 'datetime2', default: () => 'CURRENT_TIMESTAMP' })
  vigenteDesde: Date;

  @Column({ type: 'datetime2', nullable: true })
  vigenteHasta: Date | null;
}
