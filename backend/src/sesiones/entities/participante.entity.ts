import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum TipoParticipante {
  EMPLEADO = 'empleado',
  CLIENTE = 'cliente',
}

@Entity()
export class Participante {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 16 })
  tipo: TipoParticipante;

  // TODO: cifrado a nivel de columna (Always Encrypted en Azure SQL) antes de manejar clientes reales.
  @Column({ type: 'varchar', length: 500 })
  datosContactoCifrados: string;
}
