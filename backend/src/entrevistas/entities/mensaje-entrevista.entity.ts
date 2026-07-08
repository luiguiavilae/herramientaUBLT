import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum RolMensaje {
  PARTICIPANTE = 'participante',
  IA = 'ia',
}

@Entity()
export class MensajeEntrevista {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  entrevistaId: string;

  @Column({ type: 'varchar', length: 16 })
  rol: RolMensaje;

  @Column({ type: 'text' })
  texto: string;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  timestamp: Date;
}
