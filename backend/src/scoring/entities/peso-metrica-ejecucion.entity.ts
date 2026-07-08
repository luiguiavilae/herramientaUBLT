import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum MetricaEjecucion {
  TASA_FINALIZACION = 'tasa_finalizacion',
  TIEMPO_TAREA = 'tiempo_tarea',
  PERCEPCION_USABILIDAD = 'percepcion_usabilidad',
  SEQ = 'seq',
}

@Entity()
export class PesoMetricaEjecucion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 32 })
  version: string;

  @Column({ type: 'varchar', length: 32 })
  metrica: MetricaEjecucion;

  @Column({ type: 'float' })
  peso: number;

  @Column({ type: 'datetime2', default: () => 'CURRENT_TIMESTAMP' })
  vigenteDesde: Date;

  @Column({ type: 'datetime2', nullable: true })
  vigenteHasta: Date | null;
}
