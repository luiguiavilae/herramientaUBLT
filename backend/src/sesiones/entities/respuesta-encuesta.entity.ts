import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class RespuestaEncuesta {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  sesionId: string;

  @Column()
  preguntaId: string;

  @Column({ type: 'varchar', length: 2000 })
  valor: string;
}
